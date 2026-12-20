export type SpeechSpeed = 'slow' | 'normal' | 'fast';

export const SPEECH_SPEED_RATES: Record<SpeechSpeed, number> = {
  slow: 0.6,
  normal: 0.95,
  fast: 1.35,
};

export const SPEECH_SPEED_LABELS: Record<SpeechSpeed, string> = {
  slow: 'धीमा',
  normal: 'सामान्य',
  fast: 'तेज़',
};

const audioCache = new Map<string, string>();
let activeAudioEl: HTMLAudioElement | null = null;

export function stopActiveAudio(): void {
  if (activeAudioEl) {
    activeAudioEl.pause();
    activeAudioEl.currentTime = 0;
    activeAudioEl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
}

export async function speakHindi(
  text: string,
  options?: { preferOnlineTts?: boolean; rate?: number; speed?: SpeechSpeed }
): Promise<'server-tts' | 'browser-tts' | 'unavailable'> {
  const clean = text.trim();
  if (!clean) return 'unavailable';

  stopActiveAudio();

  const resolvedRate =
    options?.rate ?? (options?.speed ? SPEECH_SPEED_RATES[options.speed] : 0.95);
  const preferOnline = options?.preferOnlineTts ?? false;

  // Instant playback: use cached server audio immediately if already fetched
  const cachedUrl = audioCache.get(clean);
  if (cachedUrl) {
    try {
      const audio = new Audio(cachedUrl);
      audio.playbackRate = resolvedRate;
      activeAudioEl = audio;
      await audio.play();
      return 'server-tts';
    } catch {
      // Fall through to instant browser TTS
    }
  }

  // Only wait for server TTS network fetch when explicitly requested
  if (preferOnline && typeof navigator !== 'undefined' && navigator.onLine) {
    try {
      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 3200);
      const res = await fetch('/api/tts', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text: clean }),
        signal: controller.signal,
      });
      window.clearTimeout(timeoutId);
      if (res.ok) {
        const data = (await res.json()) as { audioBase64?: string; mimeType?: string };
        if (data.audioBase64) {
          const dataUrl = `data:${data.mimeType || 'audio/wav'};base64,${data.audioBase64}`;
          audioCache.set(clean, dataUrl);
          const audio = new Audio(dataUrl);
          audio.playbackRate = resolvedRate;
          activeAudioEl = audio;
          await audio.play();
          return 'server-tts';
        }
      }
    } catch {
      // Fall through immediately to zero-lag browser speechSynthesis
    }
  }

  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    return new Promise((resolve) => {
      const utter = new SpeechSynthesisUtterance(clean);
      utter.lang = 'hi-IN';
      utter.rate = resolvedRate;
      utter.pitch = 1.0;

      const voices = window.speechSynthesis.getVoices();
      const hindiVoice =
        voices.find((v) => v.lang.toLowerCase().startsWith('hi-in')) ||
        voices.find((v) => v.lang.toLowerCase().startsWith('hi'));
      if (hindiVoice) {
        utter.voice = hindiVoice;
      }

      utter.onend = () => resolve('browser-tts');
      utter.onerror = () => resolve('unavailable');
      window.speechSynthesis.speak(utter);
    });
  }

  return 'unavailable';
}
