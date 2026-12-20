import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { GoogleGenAI } from '@google/genai';

const app = express();
const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

app.use(express.json({ limit: '10mb' }));

const hasGeminiKey = Boolean(process.env.GEMINI_API_KEY);

const ai = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

// Dedicated v1beta client for TTS models (required by gemini-3.8-flash-lite-tts)
const audioAi = hasGeminiKey
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    })
  : null;

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    onlineAssessmentAvailable: Boolean(ai),
  });
});

function sanitizeAudioMimeType(raw?: string): string {
  const cleaned = (raw || 'audio/webm').split(';')[0].trim().toLowerCase();
  if (cleaned === 'audio/mp4' || cleaned === 'audio/m4a' || cleaned === 'audio/x-m4a') return 'audio/mp4';
  if (cleaned === 'audio/wav' || cleaned === 'audio/x-wav' || cleaned === 'audio/wave') return 'audio/wav';
  if (cleaned === 'audio/ogg') return 'audio/ogg';
  if (cleaned === 'audio/mp3' || cleaned === 'audio/mpeg') return 'audio/mp3';
  if (cleaned === 'audio/aac') return 'audio/aac';
  return 'audio/webm';
}

app.post('/api/assess-pronunciation', async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'ऑनलाइन ध्वनि विश्लेषण सेवा अभी कॉन्फ़िगर नहीं है। आप स्थानीय पहचान मोड का उपयोग जारी रख सकते हैं।',
    });
    return;
  }

  try {
    const body = req.body as {
      targetChar?: string;
      audioBase64?: string;
      mimeType?: string;
      confidenceThreshold?: number;
      asrTranscript?: string;
    };

    const targetChar = typeof body.targetChar === 'string' ? body.targetChar.trim() : '';
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType = sanitizeAudioMimeType(typeof body.mimeType === 'string' ? body.mimeType : undefined);
    const threshold =
      typeof body.confidenceThreshold === 'number' && body.confidenceThreshold >= 0.2 && body.confidenceThreshold <= 0.95
        ? body.confidenceThreshold
        : 0.55;

    if (!targetChar || !audioBase64) {
      res.status(400).json({ error: 'लक्ष्य अक्षर और ऑडियो डेटा आवश्यक हैं।' });
      return;
    }

    const systemInstruction = `You are a strict, child-friendly Hindi phonetics and Varnamala pronunciation evaluator.
Listen carefully to the actual spoken audio clip and evaluate the exact Devanagari consonant, vowel, matra, barahkhadi syllable, or conjunct spoken by the learner.
Pay special acoustic attention to:
1. Aspiration contrast: क vs ख, ग vs घ, च vs छ, ज vs झ, ट vs ठ, ड vs ढ, त vs थ, द vs ध, प vs फ, ब vs भ.
2. Retroflex vs dental contrast: ट vs त, ठ vs थ, ड vs द, ढ vs ध, ण vs न.
3. Sibilant contrast: श vs ष vs स.
4. Vowel length / matra duration: अ vs आ, इ vs ई, उ vs ऊ, कि vs की, कु vs कू, के vs कै, को vs कौ.
If the audio is mostly silence, background noise, cut off, or ambiguous, return status "unclear" with low confidence. NEVER mark an ambiguous or noisy clip as "incorrect".
All feedback strings MUST be warm, concise, simple Hindi (Devanagari).
When status is "correct", feedbackHindi must be "बहुत बढ़िया! आपका उच्चारण बिल्कुल सही है।".
When status is "incorrect", feedbackHindi must be "आपने बोला: <detected> · सही अक्षर: <target>" and detailHindi must be "गलत उच्चारण। कृपया सही आवाज़ सुनकर दोबारा प्रयास करें।".
When status is "unclear", feedbackHindi must be "आवाज़ स्पष्ट नहीं है, कृपया दोबारा बोलें।".`;

    const promptText = `Target Hindi character/syllable: "${targetChar}".
Confidence threshold for deciding match/mismatch: ${threshold.toFixed(2)}.
${body.asrTranscript ? `Browser speech hint (may be imprecise, trust your own hearing first): "${body.asrTranscript}".` : ''}
Evaluate the spoken audio against "${targetChar}" and return structured JSON.`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      system_instruction: systemInstruction,
      input: [
        {
          type: 'audio',
          mime_type: mimeType,
          data: audioBase64,
        },
        {
          type: 'text',
          text: promptText,
        },
      ],
      generation_config: { thinking_level: 'minimal' },
      store: false,
      response_format: {
        type: 'text',
        mime_type: 'application/json',
        schema: {
          type: 'object',
          properties: {
            status: {
              type: 'string',
              enum: ['correct', 'incorrect', 'unclear'],
            },
            detected: {
              type: 'string',
              description: 'Exact Devanagari character or syllable heard in the audio (empty string if unclear).',
            },
            confidence: {
              type: 'number',
              description: 'Acoustic confidence score between 0 and 1.',
            },
            feedbackHindi: {
              type: 'string',
            },
            detailHindi: {
              type: 'string',
            },
            tipHindi: {
              type: 'string',
              description: 'Short Hindi tip on tongue position, breath/aspiration, or vowel length.',
            },
          },
          required: ['status', 'detected', 'confidence', 'feedbackHindi', 'detailHindi', 'tipHindi'],
        },
      },
    });

    const rawJson = interaction.output_text?.trim();
    if (!rawJson) {
      res.status(502).json({ error: 'ध्वनि मूल्यांकन से उत्तर प्राप्त नहीं हुआ।' });
      return;
    }

    const parsed = JSON.parse(rawJson) as {
      status: 'correct' | 'incorrect' | 'unclear';
      detected: string;
      confidence: number;
      feedbackHindi: string;
      detailHindi: string;
      tipHindi: string;
    };

    const confidence = Math.max(0, Math.min(1, Number(parsed.confidence) || 0));
    const finalStatus = confidence < threshold ? 'unclear' : parsed.status;

    res.json({
      status: finalStatus,
      target: targetChar,
      detected: parsed.detected || '',
      confidence,
      feedbackHindi:
        finalStatus === 'unclear'
          ? 'एक बार फिर सुनिए और बोलिए।'
          : parsed.feedbackHindi,
      detailHindi:
        finalStatus === 'unclear' && parsed.status !== 'unclear'
          ? `ध्वनि पूरी तरह स्पष्ट नहीं थी (विश्वास स्तर: ${Math.round(confidence * 100)}%)।`
          : parsed.detailHindi,
      tipHindi: parsed.tipHindi,
      shouldReplayTarget: finalStatus !== 'correct',
      source: 'online-acoustic',
    });
  } catch (err) {
    console.error('assess-pronunciation error:', err);
    const status = err && typeof err === 'object' && 'status' in err ? Number((err as { status: unknown }).status) : 500;
    const isRateLimit = status === 429;
    res.status(isRateLimit ? 429 : 500).json({
      error: isRateLimit
        ? 'अभी अनुरोध सीमा पूरी हो गई है — कृपया कुछ देर बाद दोबारा प्रयास करें।'
        : 'ऑनलाइन ध्वनि मूल्यांकन अभी उपलब्ध नहीं है। कृपया दोबारा प्रयास करें।',
    });
  }
});

app.post('/api/tts', async (req, res) => {
  if (!audioAi) {
    res.status(503).json({
      error: 'TTS unavailable, use browser speech synthesis.',
    });
    return;
  }

  try {
    const body = req.body as { text?: string };
    const text = typeof body.text === 'string' ? body.text.trim() : '';
    if (!text || text.length > 120) {
      res.status(400).json({ error: 'Invalid text input for TTS.' });
      return;
    }

    const interaction = await audioAi.interactions.create({
      model: 'gemini-3.8-flash-lite-tts',
      input: [
        {
          type: 'text',
          text,
          annotations: [
            {
              type: 'speech_metadata',
              style: 'Clear, slow, warm Hindi elementary school teacher pronouncing Devanagari letters distinctly for children',
            },
          ],
        },
      ],
      response_format: { type: 'audio' },
      generation_config: {
        speech_config: [
          {
            language: 'hi-IN',
            voice: 'Kore',
          },
        ],
      },
      store: false,
    });

    const audio = interaction.output_audio;
    if (!audio?.data) {
      res.status(502).json({ error: 'No audio returned by TTS model.' });
      return;
    }

    res.json({
      audioBase64: audio.data,
      mimeType: audio.mime_type || 'audio/wav',
    });
  } catch (err) {
    console.error('tts error:', err);
    res.status(502).json({ error: 'Server TTS request failed.' });
  }
});

app.post('/api/transcribe-hindi', async (req, res) => {
  if (!ai) {
    res.status(503).json({
      error: 'ऑनलाइन ट्रांसक्रिप्शन सेवा उपलब्ध नहीं है।',
    });
    return;
  }

  let timeoutId: ReturnType<typeof setTimeout> | undefined;
  try {
    const body = req.body as { audioBase64?: string; mimeType?: string };
    const audioBase64 = typeof body.audioBase64 === 'string' ? body.audioBase64.trim() : '';
    const mimeType = sanitizeAudioMimeType(typeof body.mimeType === 'string' ? body.mimeType : undefined);

    if (!audioBase64) {
      res.status(400).json({ error: 'ऑडियो डेटा प्राप्त नहीं हुआ।' });
      return;
    }

    const interactionPromise = ai.interactions.create({
      model: 'gemini-helium',
      system_instruction:
        'You are a fast, exact Hindi Varnamala speech recognizer. Output ONLY the exact spoken Hindi vowel, consonant, barahkhadi syllable, conjunct, or word in Devanagari Unicode script (for example: क, का, कि, की, कु, कू, आ, इ, ई, उ, ऊ, ख, ग, घ). Never output Roman transliteration (never ka, kaa, aa, ee) and never add explanations or punctuation. If the audio is silent or unintelligible noise, output an empty string.',
      input: [
        {
          type: 'audio',
          data: audioBase64,
          mime_type: mimeType,
        },
        {
          type: 'text',
          text: 'Transcribe the exact spoken Hindi letter/syllable/word in Devanagari script.',
        },
      ],
      generation_config: { thinking_level: 'minimal' },
      store: false,
    });

    const timeoutPromise = new Promise<never>((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('transcribe_timeout')), 12000);
    });

    const interaction = await Promise.race([interactionPromise, timeoutPromise]);
    const raw = (interaction.output_text || '').trim();
    const cleaned = raw.replace(/^["'`]+|["'`।.,!?;:]+$/g, '').trim();
    res.json({ transcript: cleaned });
  } catch (err) {
    const isTimeout = err instanceof Error && err.message === 'transcribe_timeout';
    const status = err && typeof err === 'object' && 'status' in err ? Number((err as { status: unknown }).status) : 502;
    const isRateLimit = status === 429;
    console.warn('transcribe-hindi error:', isTimeout ? 'timeout (>12s)' : err instanceof Error ? err.message : err);
    res.status(isTimeout ? 504 : isRateLimit ? 429 : 502).json({
      error: isTimeout
        ? 'आवाज़ पहचानने में समय ज़्यादा लगा — "तुरंत लाइव" मोड आज़माएँ।'
        : isRateLimit
          ? 'अभी स्मार्ट माइक की सीमा पूरी हो गई है — कृपया "तुरंत लाइव" मोड इस्तेमाल करें।'
          : 'हिंदी ऑडियो पहचान में समस्या आई।',
    });
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distPath, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`BaraRead server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
