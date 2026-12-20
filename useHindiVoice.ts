import { useCallback, useEffect, useRef, useState } from 'react';
import {
  applyFinalToStream,
  applyPartialToStream,
  createEmptyContinuousStream,
  normalizeTranscriptToDevanagari,
  resolveLiveDisplayText,
  type ContinuousStreamState,
} from '../utils/hindiPhonetics';

export type MicPermissionState = 'unknown' | 'granted' | 'denied' | 'unsupported';

export type VoiceEngineMode = 'smart' | 'browser';

export type VoiceEngineState =
  | 'idle'
  | 'starting'
  | 'listening'
  | 'hearing-speech'
  | 'processing'
  | 'restarting'
  | 'error';

interface BrowserSpeechAlternative {
  transcript: string;
  confidence: number;
}

interface BrowserSpeechResult {
  readonly isFinal: boolean;
  readonly length: number;
  [index: number]: BrowserSpeechAlternative;
}

interface BrowserSpeechEvent {
  readonly resultIndex: number;
  readonly results: {
    readonly length: number;
    [index: number]: BrowserSpeechResult;
  };
}

interface BrowserSpeechRecognition {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  maxAlternatives: number;
  onstart: (() => void) | null;
  onaudiostart: (() => void) | null;
  onsoundstart: (() => void) | null;
  onspeechstart: (() => void) | null;
  onspeechend: (() => void) | null;
  onnomatch: (() => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string; message?: string }) => void) | null;
  onresult: ((event: BrowserSpeechEvent) => void) | null;
  start: () => void;
  stop: () => void;
  abort: () => void;
}

interface SpeechWindow extends Window {
  SpeechRecognition?: new () => BrowserSpeechRecognition;
  webkitSpeechRecognition?: new () => BrowserSpeechRecognition;
}

export interface UtteranceResultPayload {
  rawTranscript: string;
  characters: string[];
  ambiguousTokens: string[];
  confidence: number;
  rms: number;
  durationMs: number;
  audioBase64?: string;
  mimeType?: string;
  source: VoiceEngineMode;
}

interface UseHindiVoiceOptions {
  continuous: boolean;
  captureAudioClip?: boolean;
  engineMode?: VoiceEngineMode;
  smartAvailable?: boolean;
  onStreamChar?: (chars: string[], raw: string, confidence: number) => void;
  onPartialChar?: (chars: string[], raw: string) => void;
  onFinalUtterance?: (payload: UtteranceResultPayload) => void;
}

function isMobileBrowser(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /Android|iPhone|iPad|iPod|Mobile/i.test(navigator.userAgent);
}

function describeMicError(err: unknown): { perm: MicPermissionState; message: string } {
  const name = err && typeof err === 'object' && 'name' in err ? String((err as { name: unknown }).name) : '';
  if (name === 'NotFoundError' || name === 'DevicesNotFoundError') {
    return {
      perm: 'unsupported',
      message: 'कोई माइक्रोफोन नहीं मिला। कृपया हेडफोन या माइक जोड़कर पुनः प्रयास करें।',
    };
  }
  if (name === 'NotReadableError' || name === 'TrackStartError') {
    return {
      perm: 'granted',
      message: 'माइक्रोफोन किसी अन्य ऐप द्वारा उपयोग में है। उसे बंद करके फिर दबाएँ।',
    };
  }
  return {
    perm: 'denied',
    message: 'माइक्रोफोन अनुमति नहीं मिली! ब्राउज़र एड्रेस बार में ताला (🔒) दबाकर Microphone को Allow करें।',
  };
}

function pickSupportedAudioMime(): string | undefined {
  if (typeof MediaRecorder === 'undefined') return undefined;
  const candidates = [
    'audio/webm;codecs=opus',
    'audio/webm',
    'audio/mp4',
    'audio/ogg;codecs=opus',
    'audio/ogg',
  ];
  return candidates.find((m) => {
    try {
      return MediaRecorder.isTypeSupported(m);
    } catch {
      return false;
    }
  });
}

function cleanMimeType(raw?: string): string {
  const base = (raw || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (base === 'audio/mp4' || base === 'audio/m4a') return 'audio/mp4';
  if (base === 'audio/ogg') return 'audio/ogg';
  if (base === 'audio/wav' || base === 'audio/x-wav') return 'audio/wav';
  return 'audio/webm';
}

function blobToBase64(blob: Blob): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      resolve(result.includes(',') ? result.split(',')[1] : result);
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(blob);
  });
}

export function useHindiVoice({
  continuous,
  captureAudioClip = false,
  engineMode = 'browser',
  smartAvailable = false,
  onStreamChar,
  onPartialChar,
  onFinalUtterance,
}: UseHindiVoiceOptions) {
  const [isListening, setIsListening] = useState(false);
  const [activeMode, setActiveMode] = useState<VoiceEngineMode>(engineMode);
  const [engineState, setEngineState] = useState<VoiceEngineState>('idle');
  const [permission, setPermission] = useState<MicPermissionState>('unknown');
  const [interimText, setInterimText] = useState('');
  const [lastRawTranscript, setLastRawTranscript] = useState('');
  const [lastConfidence, setLastConfidence] = useState<number | null>(null);
  const [ambiguousWarning, setAmbiguousWarning] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [volumeLevel, setVolumeLevel] = useState(0);
  const [waveformBars, setWaveformBars] = useState<number[]>(() => Array(24).fill(0.08));
  const [streamState, setStreamState] = useState<ContinuousStreamState>(() =>
    createEmptyContinuousStream()
  );
  const [callbackCount, setCallbackCount] = useState(0);
  const [suggestSmartFallback, setSuggestSmartFallback] = useState(false);
  const [pendingTranscriptions, setPendingTranscriptions] = useState(0);

  const recognitionRef = useRef<BrowserSpeechRecognition | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const rafRef = useRef<number | null>(null);
  const pulseIntervalRef = useRef<number | null>(null);
  const restartTimerRef = useRef<number | null>(null);
  const watchdogTimerRef = useRef<number | null>(null);
  const shouldKeepRunningRef = useRef(false);
  const speechActiveRef = useRef(false);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const clipStartRef = useRef<number>(0);
  const peakRmsRef = useRef<number>(0);
  const sessionIdRef = useRef(0);
  const callbackCountRef = useRef(0);
  const smartSpeechStartedAtRef = useRef<number>(0);
  const smartLastLoudAtRef = useRef<number>(0);
  const smartStoppingSegmentRef = useRef(false);
  const smartFlushOnStopRef = useRef(false);
  const smartNoiseFloorRef = useRef(0.015);
  const smartInFlightRef = useRef(0);
  const smartAbortRef = useRef<AbortController | null>(null);

  const onStreamCharRef = useRef(onStreamChar);
  const onPartialCharRef = useRef(onPartialChar);
  const onFinalUtteranceRef = useRef(onFinalUtterance);
  const continuousRef = useRef(continuous);
  const captureClipRef = useRef(captureAudioClip);
  const engineModeRef = useRef(engineMode);
  const smartAvailableRef = useRef(smartAvailable);

  onStreamCharRef.current = onStreamChar;
  onPartialCharRef.current = onPartialChar;
  onFinalUtteranceRef.current = onFinalUtterance;
  continuousRef.current = continuous;
  captureClipRef.current = captureAudioClip;
  engineModeRef.current = engineMode;
  smartAvailableRef.current = smartAvailable;

  const permissionRef = useRef<MicPermissionState>(permission);
  permissionRef.current = permission;

  useEffect(() => {
    if (!isListening) {
      setActiveMode(engineMode);
    }
  }, [engineMode, isListening]);

  // Reflect actual browser microphone permission status on load
  useEffect(() => {
    if (typeof navigator === 'undefined' || !navigator.permissions?.query) return;
    let active = true;
    navigator.permissions
      .query({ name: 'microphone' as PermissionName })
      .then((status) => {
        if (!active) return;
        const mapState = (s: PermissionState): MicPermissionState =>
          s === 'granted' ? 'granted' : s === 'denied' ? 'denied' : 'unknown';
        setPermission(mapState(status.state));
        status.onchange = () => {
          if (active) setPermission(mapState(status.state));
        };
      })
      .catch(() => {
        // Permissions API may not support 'microphone' in all browsers
      });
    return () => {
      active = false;
    };
  }, []);

  const requestMicPermission = useCallback(async (): Promise<boolean> => {
    if (typeof navigator === 'undefined' || !navigator.mediaDevices?.getUserMedia) {
      setPermission('unsupported');
      setErrorMessage('इस ब्राउज़र में माइक्रोफोन एक्सेस उपलब्ध नहीं है। कृपया Chrome या Edge उपयोग करें।');
      return false;
    }
    try {
      const testStream = await navigator.mediaDevices.getUserMedia({ audio: true });
      testStream.getTracks().forEach((t) => t.stop());
      setPermission('granted');
      setErrorMessage(null);
      return true;
    } catch (err) {
      const info = describeMicError(err);
      setPermission(info.perm);
      setErrorMessage(info.message);
      return false;
    }
  }, []);

  const isSpeechRecognitionSupported = (() => {
    if (typeof window === 'undefined') return false;
    const w = window as SpeechWindow;
    return Boolean(w.SpeechRecognition || w.webkitSpeechRecognition);
  })();

  const isSmartCaptureSupported =
    typeof navigator !== 'undefined' &&
    Boolean(navigator.mediaDevices?.getUserMedia) &&
    typeof MediaRecorder !== 'undefined';

  const clearTimers = useCallback(() => {
    if (restartTimerRef.current !== null) {
      window.clearTimeout(restartTimerRef.current);
      restartTimerRef.current = null;
    }
    if (pulseIntervalRef.current !== null) {
      window.clearInterval(pulseIntervalRef.current);
      pulseIntervalRef.current = null;
    }
    if (watchdogTimerRef.current !== null) {
      window.clearTimeout(watchdogTimerRef.current);
      watchdogTimerRef.current = null;
    }
  }, []);

  const stopMediaResources = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (pulseIntervalRef.current !== null) {
      window.clearInterval(pulseIntervalRef.current);
      pulseIntervalRef.current = null;
    }
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      try {
        mediaRecorderRef.current.stop();
      } catch {
        // Ignore already-stopped
      }
    }
    mediaRecorderRef.current = null;

    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
    analyserRef.current = null;

    if (streamRef.current) {
      streamRef.current.getTracks().forEach((t) => t.stop());
      streamRef.current = null;
    }
    speechActiveRef.current = false;
    smartSpeechStartedAtRef.current = 0;
    smartLastLoudAtRef.current = 0;
    setVolumeLevel(0);
    setWaveformBars(Array(24).fill(0.08));
  }, []);

  const abortBrowserRecognition = useCallback(() => {
    if (recognitionRef.current) {
      const rec = recognitionRef.current;
      recognitionRef.current = null;
      rec.onstart = null;
      rec.onaudiostart = null;
      rec.onsoundstart = null;
      rec.onspeechstart = null;
      rec.onspeechend = null;
      rec.onnomatch = null;
      rec.onresult = null;
      rec.onerror = null;
      rec.onend = null;
      try {
        rec.abort();
      } catch {
        try {
          rec.stop();
        } catch {
          // Ignore
        }
      }
    }
  }, []);

  const stop = useCallback((opts?: { preserveError?: boolean }) => {
    const flushSmart =
      !opts?.preserveError &&
      activeMode === 'smart' &&
      mediaRecorderRef.current &&
      mediaRecorderRef.current.state === 'recording' &&
      smartSpeechStartedAtRef.current > 0;

    shouldKeepRunningRef.current = false;
    clearTimers();
    abortBrowserRecognition();

    if (flushSmart && mediaRecorderRef.current) {
      // Allow onstop handler to flush the spoken clip to /api/transcribe-hindi!
      smartFlushOnStopRef.current = true;
      smartStoppingSegmentRef.current = true;
      try {
        mediaRecorderRef.current.stop();
      } catch {
        stopMediaResources();
      }
      setIsListening(false);
      setEngineState('processing');
      return;
    }

    if (smartAbortRef.current) {
      smartAbortRef.current.abort();
      smartAbortRef.current = null;
    }

    setIsListening(false);
    if (!opts?.preserveError) {
      setEngineState('idle');
    }
    setInterimText('');
    setStreamState((prev) => ({ ...prev, interimChars: [], rawInterim: '' }));
    stopMediaResources();
  }, [abortBrowserRecognition, activeMode, clearTimers, stopMediaResources]);

  const clearStream = useCallback(() => {
    setStreamState(createEmptyContinuousStream());
    setInterimText('');
    setLastRawTranscript('');
    setLastConfidence(null);
    setAmbiguousWarning(null);
    setErrorMessage(null);
    setSuggestSmartFallback(false);
    setCallbackCount(0);
    callbackCountRef.current = 0;
  }, []);

  const startReactivePulseMeter = useCallback(() => {
    if (pulseIntervalRef.current !== null) return;
    pulseIntervalRef.current = window.setInterval(() => {
      if (!shouldKeepRunningRef.current) return;
      const active = speechActiveRef.current;
      const t = Date.now() / 160;
      const bars: number[] = [];
      for (let i = 0; i < 24; i++) {
        const wave = Math.abs(Math.sin(t + i * 0.45));
        bars.push(active ? Math.max(0.2, Math.min(0.95, 0.25 + wave * 0.7)) : 0.1 + wave * 0.14);
      }
      setWaveformBars(bars);
      setVolumeLevel(active ? 0.62 + Math.sin(t) * 0.2 : 0.12);
    }, 90);
  }, []);

  const applyTranscribedSegment = useCallback(
    (
      rawText: string,
      opts: {
        rms: number;
        durationMs: number;
        audioBase64?: string;
        mimeType?: string;
        source: VoiceEngineMode;
        confidence?: number;
      }
    ) => {
      const cleanRaw = rawText.trim();
      if (!cleanRaw) return;

      callbackCountRef.current += 1;
      setCallbackCount(callbackCountRef.current);
      setSuggestSmartFallback(false);

      const parsed = normalizeTranscriptToDevanagari(cleanRaw);
      const confidence = opts.confidence ?? 0.88;

      setLastRawTranscript(cleanRaw);
      setLastConfidence(confidence);
      setInterimText('');
      setStreamState((prev) => applyFinalToStream(prev, cleanRaw));

      if (parsed.ambiguousTokens.length > 0 && parsed.chars.length === 0) {
        setAmbiguousWarning(
          `सुनने में "${cleanRaw}" आया — यह स्पष्ट हिंदी अक्षर नहीं लगा, कृपया साफ़ दोबारा बोलें।`
        );
      } else {
        setAmbiguousWarning(null);
      }

      if (parsed.chars.length > 0 && onStreamCharRef.current) {
        onStreamCharRef.current(parsed.chars, cleanRaw, confidence);
      }

      if (onFinalUtteranceRef.current) {
        onFinalUtteranceRef.current({
          rawTranscript: cleanRaw,
          characters: parsed.chars,
          ambiguousTokens: parsed.ambiguousTokens,
          confidence,
          rms: opts.rms,
          durationMs: opts.durationMs,
          audioBase64: opts.audioBase64,
          mimeType: opts.mimeType,
          source: opts.source,
        });
      }
    },
    []
  );

  const transcribeAudioBlob = useCallback(
    async (
      blob: Blob,
      rawMime: string,
      rms: number,
      durationMs: number,
      targetSessionId: number
    ) => {
      if (blob.size < 450) return;

      // Single-flight guard: drop stale queued clips instead of piling up lag
      if (smartInFlightRef.current >= 1) {
        return;
      }

      const mimeType = cleanMimeType(rawMime);
      const base64 = await blobToBase64(blob);
      if (!base64) return;

      const controller = new AbortController();
      smartAbortRef.current = controller;
      const timeoutId = window.setTimeout(() => controller.abort(), 13000);

      smartInFlightRef.current += 1;
      setPendingTranscriptions(smartInFlightRef.current);
      if (sessionIdRef.current === targetSessionId) {
        setEngineState('processing');
      }

      try {
        const res = await fetch('/api/transcribe-hindi', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ audioBase64: base64, mimeType }),
          signal: controller.signal,
        });

        if (!res.ok) {
          const errJson = (await res.json().catch(() => ({}))) as { error?: string };
          if (sessionIdRef.current === targetSessionId) {
            setErrorMessage(errJson.error || 'आवाज़ पहचानने में समस्या आई। कृपया फिर से बोलें।');
          }
          return;
        }

        const data = (await res.json()) as { transcript?: string };
        const transcript = (data.transcript || '').trim();

        if (sessionIdRef.current !== targetSessionId) return;

        if (transcript) {
          setErrorMessage(null);
          applyTranscribedSegment(transcript, {
            rms,
            durationMs,
            audioBase64: base64,
            mimeType,
            source: 'smart',
            confidence: 0.88,
          });
        } else if (rms >= 0.05) {
          setAmbiguousWarning('आवाज़ स्पष्ट नहीं थी, कृपया माइक के पास थोड़ा ज़ोर से "क" बोलें।');
        }
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
        if (sessionIdRef.current === targetSessionId) {
          setErrorMessage('इंटरनेट धीमा है — तुरंत नतीजे के लिए "तुरंत लाइव" मोड चुनें।');
        }
      } finally {
        window.clearTimeout(timeoutId);
        if (smartAbortRef.current === controller) {
          smartAbortRef.current = null;
        }
        smartInFlightRef.current = Math.max(0, smartInFlightRef.current - 1);
        setPendingTranscriptions(smartInFlightRef.current);
        if (sessionIdRef.current === targetSessionId) {
          if (shouldKeepRunningRef.current) {
            setEngineState(speechActiveRef.current ? 'hearing-speech' : 'listening');
          } else if (smartInFlightRef.current === 0) {
            setEngineState('idle');
            stopMediaResources();
          }
        }
      }
    },
    [applyTranscribedSegment, stopMediaResources]
  );

  const startSmartSegmentRecorder = useCallback(
    (mediaStream: MediaStream, targetSessionId: number) => {
      if (!shouldKeepRunningRef.current || sessionIdRef.current !== targetSessionId) return;

      const mimeOptions = pickSupportedAudioMime();
      let recorder: MediaRecorder;
      try {
        recorder = mimeOptions
          ? new MediaRecorder(mediaStream, { mimeType: mimeOptions })
          : new MediaRecorder(mediaStream);
      } catch {
        setErrorMessage('इस ब्राउज़र में ऑडियो रिकॉर्डिंग शुरू नहीं हो सकी।');
        return;
      }

      const chunks: Blob[] = [];
      audioChunksRef.current = chunks;
      smartStoppingSegmentRef.current = false;
      smartFlushOnStopRef.current = false;
      smartSpeechStartedAtRef.current = 0;
      smartLastLoudAtRef.current = 0;
      peakRmsRef.current = 0;
      clipStartRef.current = Date.now();
      mediaRecorderRef.current = recorder;

      recorder.ondataavailable = (ev) => {
        if (ev.data.size > 0) {
          chunks.push(ev.data);
        }
      };

      recorder.onstop = () => {
        const hadSpeech = smartSpeechStartedAtRef.current > 0 || peakRmsRef.current >= 0.025;
        const measuredRms = peakRmsRef.current;
        const measuredDuration = smartSpeechStartedAtRef.current
          ? Math.max(200, Date.now() - smartSpeechStartedAtRef.current)
          : Math.max(200, Date.now() - clipStartRef.current);
        const recMime = recorder.mimeType || mimeOptions || 'audio/webm';
        const finalBlob = new Blob(chunks, { type: recMime });
        const wasFlushStop = smartFlushOnStopRef.current;

        smartSpeechStartedAtRef.current = 0;
        smartLastLoudAtRef.current = 0;
        speechActiveRef.current = false;
        smartStoppingSegmentRef.current = false;

        if (hadSpeech && finalBlob.size >= 450) {
          void transcribeAudioBlob(
            finalBlob,
            recMime,
            measuredRms,
            measuredDuration,
            targetSessionId
          );
        } else if (wasFlushStop && sessionIdRef.current === targetSessionId) {
          setEngineState(smartInFlightRef.current > 0 ? 'processing' : 'idle');
          stopMediaResources();
        }

        if (wasFlushStop) {
          return;
        }

        if (shouldKeepRunningRef.current && sessionIdRef.current === targetSessionId) {
          if (continuousRef.current) {
            startSmartSegmentRecorder(mediaStream, targetSessionId);
          } else if (hadSpeech) {
            shouldKeepRunningRef.current = false;
            setIsListening(false);
            stopMediaResources();
          } else {
            startSmartSegmentRecorder(mediaStream, targetSessionId);
          }
        }
      };

      try {
        recorder.start(120);
      } catch {
        setErrorMessage('माइक्रोफोन रिकॉर्डिंग शुरू नहीं हो पाई।');
      }
    },
    [stopMediaResources, transcribeAudioBlob]
  );

  const startSmartWaveformAndVadLoop = useCallback(
    (analyser: AnalyserNode, targetSessionId: number) => {
      const freqData = new Uint8Array(analyser.frequencyBinCount);
      const timeData = new Uint8Array(analyser.fftSize);
      let lastPaint = 0;
      const startTime = Date.now();
      let floorSamples = 0;
      let floorSum = 0;

      const tick = (now: number) => {
        if (!analyserRef.current || sessionIdRef.current !== targetSessionId) return;
        if (now - lastPaint > 55) {
          lastPaint = now;
          analyser.getByteTimeDomainData(timeData);
          let sumSq = 0;
          for (let i = 0; i < timeData.length; i++) {
            const normalized = (timeData[i] - 128) / 128;
            sumSq += normalized * normalized;
          }
          const rms = Math.sqrt(sumSq / timeData.length);
          if (rms > peakRmsRef.current) {
            peakRmsRef.current = rms;
          }
          setVolumeLevel(Math.min(1, rms * 5.2));

          analyser.getByteFrequencyData(freqData);
          const bars: number[] = [];
          const step = Math.max(1, Math.floor(freqData.length / 24));
          for (let b = 0; b < 24; b++) {
            const val = freqData[b * step] ?? 0;
            bars.push(Math.max(0.08, Math.min(1, val / 190)));
          }
          setWaveformBars(bars);

          // Adaptive ambient noise calibration during first 280ms
          const elapsed = Date.now() - startTime;
          if (elapsed < 280 && rms < 0.08) {
            floorSamples += 1;
            floorSum += rms;
            smartNoiseFloorRef.current = Math.max(0.01, Math.min(0.045, floorSum / floorSamples));
          }

          // Fast Voice Activity Detection for crisp, low-latency Hindi letters
          if (shouldKeepRunningRef.current && mediaRecorderRef.current?.state === 'recording' && !smartStoppingSegmentRef.current) {
            const threshold = Math.max(0.032, smartNoiseFloorRef.current * 2.4);
            const nowMs = Date.now();
            if (rms >= threshold) {
              if (smartSpeechStartedAtRef.current === 0) {
                smartSpeechStartedAtRef.current = nowMs;
              }
              smartLastLoudAtRef.current = nowMs;
              if (!speechActiveRef.current) {
                speechActiveRef.current = true;
                setEngineState('hearing-speech');
              }
            }

            if (smartSpeechStartedAtRef.current > 0) {
              const speechLen = nowMs - smartSpeechStartedAtRef.current;
              const silenceLen = nowMs - smartLastLoudAtRef.current;
              // Crisp 300ms pause cutoff or 1.35s max clip so results feel instantaneous
              if ((silenceLen >= 300 && speechLen >= 120) || speechLen >= 1350) {
                smartStoppingSegmentRef.current = true;
                try {
                  mediaRecorderRef.current.stop();
                } catch {
                  smartStoppingSegmentRef.current = false;
                }
              }
            }
          }
        }
        rafRef.current = requestAnimationFrame(tick);
      };

      rafRef.current = requestAnimationFrame(tick);
    },
    []
  );

  const readRecordedBase64 = useCallback(async (): Promise<{ base64?: string; mimeType?: string }> => {
    const chunks = audioChunksRef.current;
    if (!chunks.length) return {};
    const mimeType = cleanMimeType(mediaRecorderRef.current?.mimeType || 'audio/webm');
    const blob = new Blob(chunks, { type: mimeType });
    audioChunksRef.current = [];
    if (blob.size < 400) return {};
    const base64 = await blobToBase64(blob);
    return base64 ? { base64, mimeType } : {};
  }, []);

  const start = useCallback(
    async (modeOverride?: VoiceEngineMode) => {
      // Stop any prior session cleanly first
      shouldKeepRunningRef.current = false;
      clearTimers();
      abortBrowserRecognition();
      stopMediaResources();

      const chosenMode: VoiceEngineMode =
        modeOverride ??
        (engineModeRef.current === 'smart' && smartAvailableRef.current && isSmartCaptureSupported
          ? 'smart'
          : 'browser');

      setActiveMode(chosenMode);
      setErrorMessage(null);
      setAmbiguousWarning(null);
      setSuggestSmartFallback(false);
      peakRmsRef.current = 0;
      clipStartRef.current = Date.now();
      audioChunksRef.current = [];
      sessionIdRef.current += 1;
      const currentSessionId = sessionIdRef.current;

      // ---- MODE 1: SMART AUDIO (Real MediaRecorder + VAD + Gemini Hindi Transcription) ----
      if (chosenMode === 'smart') {
        if (!isSmartCaptureSupported) {
          setPermission('unsupported');
          setEngineState('error');
          setErrorMessage('इस ब्राउज़र में स्मार्ट ऑडियो रिकॉर्डिंग उपलब्ध नहीं है। कृपया Chrome या Edge का उपयोग करें।');
          return;
        }

        setEngineState('starting');
        try {
          const mediaStream = await navigator.mediaDevices.getUserMedia({
            audio: {
              echoCancellation: true,
              noiseSuppression: true,
              autoGainControl: true,
            },
          });
          if (sessionIdRef.current !== currentSessionId) {
            mediaStream.getTracks().forEach((t) => t.stop());
            return;
          }
          setPermission('granted');
          streamRef.current = mediaStream;
          shouldKeepRunningRef.current = true;
          setIsListening(true);
          setEngineState('listening');

          try {
            const AudioCtx =
              window.AudioContext ||
              (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
            const ctx = new AudioCtx();
            audioCtxRef.current = ctx;
            if (ctx.state === 'suspended') {
              await ctx.resume().catch(() => {});
            }
            const source = ctx.createMediaStreamSource(mediaStream);
            const analyser = ctx.createAnalyser();
            analyser.fftSize = 256;
            analyser.smoothingTimeConstant = 0.68;
            source.connect(analyser);
            analyserRef.current = analyser;
            startSmartWaveformAndVadLoop(analyser, currentSessionId);
          } catch {
            startReactivePulseMeter();
          }

          startSmartSegmentRecorder(mediaStream, currentSessionId);
          return;
        } catch (err) {
          const info = describeMicError(err);
          setPermission(info.perm);
          setEngineState('error');
          setErrorMessage(info.message);
          return;
        }
      }

      // ---- MODE 2: BROWSER LIVE SpeechRecognition (hi-IN, ZERO-LAG!) ----
      const w = window as SpeechWindow;
      const SR = typeof window !== 'undefined' ? w.SpeechRecognition || w.webkitSpeechRecognition : undefined;
      const mobile = isMobileBrowser();
      const needsRecorder = captureClipRef.current && typeof MediaRecorder !== 'undefined';

      // CRITICAL FIX: ALWAYS obtain real microphone permission first so Chrome pops the permission dialog!
      // Set starting state immediately so UI reflects permission prompt without waiting.
      setEngineState('starting');
      // On mobile Android, immediately release the permission-probe tracks before starting SR to prevent mic lock.
      if (typeof navigator !== 'undefined' && navigator.mediaDevices?.getUserMedia) {
        if (mobile && !needsRecorder) {
          if (permissionRef.current !== 'granted') {
            try {
              const probeStream = await navigator.mediaDevices.getUserMedia({ audio: true });
              probeStream.getTracks().forEach((t) => t.stop());
              setPermission('granted');
            } catch (err) {
              const info = describeMicError(err);
              setPermission(info.perm);
              setEngineState('error');
              setErrorMessage(info.message);
              return;
            }
          }
        } else {
          try {
            const mediaStream = await navigator.mediaDevices.getUserMedia({
              audio: {
                echoCancellation: true,
                noiseSuppression: true,
                autoGainControl: true,
              },
            });
            if (sessionIdRef.current !== currentSessionId) {
              mediaStream.getTracks().forEach((t) => t.stop());
              return;
            }
            setPermission('granted');
            streamRef.current = mediaStream;

            try {
              const AudioCtx =
                window.AudioContext ||
                (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
              const ctx = new AudioCtx();
              audioCtxRef.current = ctx;
              if (ctx.state === 'suspended') {
                await ctx.resume().catch(() => {});
              }
              const source = ctx.createMediaStreamSource(mediaStream);
              const analyser = ctx.createAnalyser();
              analyser.fftSize = 256;
              analyser.smoothingTimeConstant = 0.65;
              source.connect(analyser);
              analyserRef.current = analyser;
              const freqData = new Uint8Array(analyser.frequencyBinCount);
              const timeData = new Uint8Array(analyser.fftSize);
              let lastPaint = 0;
              const tick = (now: number) => {
                if (!analyserRef.current || sessionIdRef.current !== currentSessionId) return;
                if (now - lastPaint > 45) {
                  lastPaint = now;
                  analyser.getByteTimeDomainData(timeData);
                  let sumSq = 0;
                  for (let i = 0; i < timeData.length; i++) {
                    const n = (timeData[i] - 128) / 128;
                    sumSq += n * n;
                  }
                  const rms = Math.sqrt(sumSq / timeData.length);
                  if (rms > peakRmsRef.current) peakRmsRef.current = rms;
                  setVolumeLevel(Math.min(1, rms * 5.2));
                  analyser.getByteFrequencyData(freqData);
                  const step = Math.max(1, Math.floor(freqData.length / 24));
                  const bars: number[] = [];
                  for (let b = 0; b < 24; b++) {
                    bars.push(Math.max(0.08, Math.min(1, (freqData[b * step] ?? 0) / 190)));
                  }
                  setWaveformBars(bars);
                }
                rafRef.current = requestAnimationFrame(tick);
              };
              rafRef.current = requestAnimationFrame(tick);
            } catch {
              startReactivePulseMeter();
            }

            if (needsRecorder) {
              try {
                const supportedMime = pickSupportedAudioMime();
                const recorder = supportedMime
                  ? new MediaRecorder(mediaStream, { mimeType: supportedMime })
                  : new MediaRecorder(mediaStream);
                mediaRecorderRef.current = recorder;
                recorder.ondataavailable = (ev) => {
                  if (ev.data.size > 0) audioChunksRef.current.push(ev.data);
                };
                recorder.start(250);
              } catch {
                // Proceed without recorder
              }
            }
          } catch (err) {
            const info = describeMicError(err);
            setPermission(info.perm);
            setEngineState('error');
            setErrorMessage(info.message);
            return;
          }
        }
      } else if (!SR) {
        setPermission('unsupported');
        setEngineState('error');
        setErrorMessage('इस ब्राउज़र में माइक्रोफोन उपलब्ध नहीं है। कृपया Chrome या Edge का उपयोग करें।');
        return;
      }

      const shouldSkipGetUserMediaForMicLock = Boolean(SR) && mobile && !needsRecorder;

      shouldKeepRunningRef.current = true;
      setIsListening(true);
      setEngineState('starting');

      if (!SR) {
        setEngineState('listening');
        if (smartAvailableRef.current) {
          setSuggestSmartFallback(true);
          setErrorMessage('इस ब्राउज़र में लाइव SpeechRecognition नहीं है — "स्मार्ट माइक" चुनें।');
        } else {
          setErrorMessage('इस ब्राउज़र में लाइव हिंदी SpeechRecognition उपलब्ध नहीं है।');
        }
        return;
      }

      if (shouldSkipGetUserMediaForMicLock) {
        startReactivePulseMeter();
      }

      // Silent-SR watchdog: if browser SR never fires onresult in 2.5s, suggest Smart Audio mode!
      const startCallbacks = callbackCountRef.current;
      watchdogTimerRef.current = window.setTimeout(() => {
        if (
          shouldKeepRunningRef.current &&
          sessionIdRef.current === currentSessionId &&
          callbackCountRef.current === startCallbacks &&
          smartAvailableRef.current
        ) {
          setSuggestSmartFallback(true);
        }
      }, 2500);

      const launchRecognition = () => {
        if (!shouldKeepRunningRef.current || sessionIdRef.current !== currentSessionId) return;

        const rec = new SR();
        rec.lang = 'hi-IN';
        rec.continuous = continuousRef.current;
        rec.interimResults = true;
        rec.maxAlternatives = 3;

        const instanceFinalSet = new Set<string>();
        let hadFatalError = false;
        let restartDelayMs = 300;

        rec.onstart = () => {
          if (sessionIdRef.current !== currentSessionId) return;
          setPermission('granted');
          setEngineState('listening');
          setErrorMessage(null);
        };

        rec.onaudiostart = () => {
          if (sessionIdRef.current !== currentSessionId) return;
          setEngineState('listening');
        };

        rec.onsoundstart = () => {
          if (sessionIdRef.current !== currentSessionId) return;
          speechActiveRef.current = true;
          setEngineState('hearing-speech');
        };

        rec.onspeechstart = () => {
          if (sessionIdRef.current !== currentSessionId) return;
          speechActiveRef.current = true;
          setEngineState('hearing-speech');
        };

        rec.onspeechend = () => {
          speechActiveRef.current = false;
        };

        rec.onnomatch = () => {
          if (sessionIdRef.current !== currentSessionId) return;
          setAmbiguousWarning('आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।');
        };

        rec.onresult = async (event: BrowserSpeechEvent) => {
          if (sessionIdRef.current !== currentSessionId) return;

          callbackCountRef.current += 1;
          setCallbackCount(callbackCountRef.current);
          setSuggestSmartFallback(false);
          setEngineState('hearing-speech');
          speechActiveRef.current = true;

          let interimCombined = '';
          let latestFinalTranscript = '';
          let latestFinalConfidence = 0.82;
          const newlyFinalizedChunks: string[] = [];

          for (let i = 0; i < event.results.length; i++) {
            const res = event.results[i];
            if (!res || !res[0]) continue;

            let chosenAlt = res[0];
            for (let a = 0; a < res.length; a++) {
              const alt = res[a];
              if (alt && /[\u0900-\u097F]/.test(alt.transcript)) {
                chosenAlt = alt;
                break;
              }
            }

            const transcript = chosenAlt.transcript.trim();
            if (!transcript) continue;

            const confidence =
              typeof chosenAlt.confidence === 'number' && chosenAlt.confidence > 0
                ? chosenAlt.confidence
                : 0.8;

            if (res.isFinal) {
              const key = `${i}::${transcript}`;
              if (instanceFinalSet.has(key)) continue;
              instanceFinalSet.add(key);

              newlyFinalizedChunks.push(transcript);
              latestFinalTranscript = transcript;
              latestFinalConfidence = confidence;
            } else if (i >= event.resultIndex) {
              interimCombined += `${transcript} `;
            }
          }

          const cleanInterim = interimCombined.trim();

          // 1. Finalized results FIRST (deduplicated)
          if (newlyFinalizedChunks.length > 0) {
            const combinedFinalText = newlyFinalizedChunks.join(' ').trim();
            const parsedFinal = normalizeTranscriptToDevanagari(combinedFinalText);
            const durationMs = Date.now() - clipStartRef.current;
            const rms = peakRmsRef.current;

            setLastRawTranscript(cleanInterim || latestFinalTranscript);
            setLastConfidence(latestFinalConfidence);
            setStreamState((prev) => applyFinalToStream(prev, combinedFinalText));

            if (parsedFinal.ambiguousTokens.length > 0 && parsedFinal.chars.length === 0) {
              setAmbiguousWarning(`सुनने में "${combinedFinalText}" आया — कृपया हिंदी में साफ़ बोलें।`);
            } else if (!cleanInterim) {
              setAmbiguousWarning(null);
            }

            if (parsedFinal.chars.length > 0 && onStreamCharRef.current) {
              onStreamCharRef.current(parsedFinal.chars, combinedFinalText, latestFinalConfidence);
            }

            if (onFinalUtteranceRef.current) {
              let audioBase64: string | undefined;
              let mimeType: string | undefined;
              if (needsRecorder && mediaRecorderRef.current && !continuousRef.current) {
                try {
                  mediaRecorderRef.current.stop();
                  await new Promise((r) => setTimeout(r, 120));
                  const recData = await readRecordedBase64();
                  audioBase64 = recData.base64;
                  mimeType = recData.mimeType;
                } catch {
                  // Ignore clip read failure
                }
              }

              onFinalUtteranceRef.current({
                rawTranscript: combinedFinalText,
                characters: parsedFinal.chars,
                ambiguousTokens: parsedFinal.ambiguousTokens,
                confidence: latestFinalConfidence,
                rms,
                durationMs,
                audioBase64,
                mimeType,
                source: 'browser',
              });
            }

            peakRmsRef.current = 0;
            clipStartRef.current = Date.now();
            if (!continuousRef.current) {
              stop();
              return;
            }
          }

          // 2. Partial results AFTER final (so trailing partial like "घ" is never wiped!)
          if (cleanInterim) {
            const parsedInterim = normalizeTranscriptToDevanagari(cleanInterim);
            setInterimText(cleanInterim);
            setLastRawTranscript(cleanInterim);
            setStreamState((prev) => applyPartialToStream(prev, cleanInterim));
            if (parsedInterim.ambiguousTokens.length > 0 && parsedInterim.chars.length === 0) {
              setAmbiguousWarning(`सुनने में "${cleanInterim}" आया — कृपया हिंदी में साफ़ बोलें।`);
            } else {
              setAmbiguousWarning(null);
            }
            if (parsedInterim.chars.length > 0 && onPartialCharRef.current) {
              onPartialCharRef.current(parsedInterim.chars, cleanInterim);
            }
          } else if (newlyFinalizedChunks.length > 0) {
            setInterimText('');
          }
        };

        rec.onerror = (ev) => {
          if (sessionIdRef.current !== currentSessionId) return;
          if (ev.error === 'not-allowed' || ev.error === 'service-not-allowed') {
            hadFatalError = true;
            setPermission('denied');
            setEngineState('error');
            setErrorMessage('माइक्रोफोन की अनुमति अस्वीकार की गई है। ब्राउज़र सेटिंग में माइक अनुमति दें।');
            stop({ preserveError: true });
          } else if (ev.error === 'audio-capture') {
            hadFatalError = true;
            setEngineState('error');
            setErrorMessage('माइक्रोफोन हार्डवेयर व्यस्त या उपलब्ध नहीं है। अन्य ऐप बंद करके पुनः प्रयास करें।');
            stop({ preserveError: true });
          } else if (ev.error === 'language-not-supported') {
            hadFatalError = true;
            setEngineState('error');
            if (smartAvailableRef.current) {
              setSuggestSmartFallback(true);
            }
            setErrorMessage('हिंदी भाषा (hi-IN) पैक उपलब्ध नहीं है — ऊपर "स्मार्ट माइक" चुनें।');
            stop({ preserveError: true });
          } else if (ev.error === 'network') {
            restartDelayMs = 1000;
            if (smartAvailableRef.current) {
              setSuggestSmartFallback(true);
            }
            setErrorMessage('ब्राउज़र वाक-सेवा से संपर्क नहीं हो पाया — "स्मार्ट माइक" आज़माएँ।');
          } else if (ev.error === 'no-speech') {
            restartDelayMs = 450;
          } else if (ev.error === 'aborted') {
            restartDelayMs = 600;
          }
        };

        rec.onend = () => {
          if (sessionIdRef.current !== currentSessionId) return;
          speechActiveRef.current = false;

          if (!hadFatalError && shouldKeepRunningRef.current && continuousRef.current) {
            setEngineState('restarting');
            if (restartTimerRef.current !== null) {
              window.clearTimeout(restartTimerRef.current);
            }
            restartTimerRef.current = window.setTimeout(() => {
              if (shouldKeepRunningRef.current && sessionIdRef.current === currentSessionId) {
                launchRecognition();
              }
            }, restartDelayMs);
          } else if (!continuousRef.current && shouldKeepRunningRef.current) {
            shouldKeepRunningRef.current = false;
            setIsListening(false);
            setEngineState('idle');
            stopMediaResources();
          }
        };

        recognitionRef.current = rec;
        try {
          rec.start();
        } catch (err) {
          if (shouldKeepRunningRef.current && continuousRef.current) {
            restartTimerRef.current = window.setTimeout(() => launchRecognition(), 450);
          } else {
            setEngineState('error');
            setErrorMessage(
              err instanceof Error
                ? `माइक्रोफोन शुरू नहीं हो सका: ${err.message}`
                : 'माइक्रोफोन शुरू नहीं हो सका। कृपया दोबारा प्रयास करें।'
            );
          }
        }
      };

      launchRecognition();
    },
    [
      abortBrowserRecognition,
      clearTimers,
      isSmartCaptureSupported,
      readRecordedBase64,
      startReactivePulseMeter,
      startSmartSegmentRecorder,
      startSmartWaveformAndVadLoop,
      stop,
      stopMediaResources,
    ]
  );

  const stopAndCaptureClip = useCallback(async (): Promise<{
    base64?: string;
    mimeType?: string;
    rms: number;
    durationMs: number;
  }> => {
    const durationMs = Date.now() - clipStartRef.current;
    const rms = peakRmsRef.current;
    if (mediaRecorderRef.current && mediaRecorderRef.current.state !== 'inactive') {
      mediaRecorderRef.current.stop();
      await new Promise((r) => setTimeout(r, 150));
    }
    const rec = await readRecordedBase64();
    stop();
    return {
      base64: rec.base64,
      mimeType: rec.mimeType,
      rms,
      durationMs,
    };
  }, [readRecordedBase64, stop]);

  useEffect(() => {
    return () => {
      shouldKeepRunningRef.current = false;
      clearTimers();
      abortBrowserRecognition();
      stopMediaResources();
    };
  }, [abortBrowserRecognition, clearTimers, stopMediaResources]);

  const combinedLiveChars = [...streamState.finalChars, ...streamState.interimChars];
  const latestLiveChar =
    streamState.interimChars[streamState.interimChars.length - 1] ??
    streamState.finalChars[streamState.finalChars.length - 1] ??
    '';
  const liveDisplayInfo = resolveLiveDisplayText(
    combinedLiveChars,
    interimText || lastRawTranscript
  );

  return {
    isListening,
    activeMode,
    engineState,
    permission,
    interimText,
    lastRawTranscript,
    lastConfidence,
    ambiguousWarning,
    errorMessage,
    volumeLevel,
    waveformBars,
    callbackCount,
    suggestSmartFallback,
    pendingTranscriptions,
    isSpeechRecognitionSupported,
    isSmartCaptureSupported,
    finalChars: streamState.finalChars,
    interimChars: streamState.interimChars,
    combinedLiveChars,
    latestLiveChar,
    latestDisplayText: liveDisplayInfo.display,
    isFallbackRawDisplay: liveDisplayInfo.isFallbackRaw,
    start,
    stop,
    clearStream,
    stopAndCaptureClip,
    requestMicPermission,
  };
}
