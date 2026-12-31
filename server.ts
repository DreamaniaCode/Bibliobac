import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import express from 'express';
import {GoogleGenAI} from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

// Allowed French narrator voices on gemini-3.8-flash-lite-tts
const ALLOWED_VOICES = new Set(['Kore', 'Charon', 'Zephyr', 'Puck']);
const MAX_TEXT_LENGTH = 4500;
const MAX_CACHE_ENTRIES = 100;

const ttsCache = new Map<string, {buffer: Buffer; mimeType: string; createdAt: number}>();

// Dedicated v1beta client for Gemini 3.8 TTS
const audioAi = process.env.GEMINI_API_KEY
  ? new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      apiVersion: 'v1beta',
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

function setCacheEntry(key: string, buffer: Buffer, mimeType: string) {
  if (ttsCache.size >= MAX_CACHE_ENTRIES) {
    const oldestKey = ttsCache.keys().next().value;
    if (oldestKey) ttsCache.delete(oldestKey);
  }
  ttsCache.set(key, {buffer, mimeType, createdAt: Date.now()});
}

async function createServer() {
  const app = express();
  const httpServer = http.createServer(app);
  app.use(express.json({limit: '64kb'}));

  app.get('/api/tts/status', (_req, res) => {
    res.json({
      available: Boolean(audioAi),
      voices: [
        {id: 'Kore', label: 'Claire', role: 'Professeure chaleureuse'},
        {id: 'Charon', label: 'Professeur', role: 'Voix grave et posée'},
        {id: 'Zephyr', label: 'Salma', role: 'Lecture douce et claire'},
        {id: 'Puck', label: 'Karim', role: 'Narration dynamique'},
      ],
    });
  });

  app.post('/api/tts', async (req, res) => {
    if (!audioAi) {
      res.status(503).json({
        error: 'Le service de voix studio n’est pas configuré sur le serveur.',
      });
      return;
    }

    const rawText = typeof req.body?.text === 'string' ? req.body.text.trim() : '';
    const requestedVoice = typeof req.body?.voice === 'string' ? req.body.voice : 'Kore';
    const voice = ALLOWED_VOICES.has(requestedVoice) ? requestedVoice : 'Kore';

    if (!rawText) {
      res.status(400).json({error: 'Texte audio manquant.'});
      return;
    }
    if (rawText.length > MAX_TEXT_LENGTH) {
      res.status(400).json({error: 'Le texte dépasse la limite autorisée pour la synthèse studio.'});
      return;
    }

    const cacheKey = crypto.createHash('sha256').update(`${voice}:${rawText}`).digest('hex');
    const cached = ttsCache.get(cacheKey);
    if (cached) {
      res.setHeader('Content-Type', cached.mimeType);
      res.setHeader('Content-Length', String(cached.buffer.length));
      res.setHeader('Cache-Control', 'public, max-age=604800');
      res.setHeader('X-Audio-Cache', 'HIT');
      res.send(cached.buffer);
      return;
    }

    try {
      const styleMap: Record<string, string> = {
        Kore: 'Voix féminine humaine, chaleureuse, articulée et posée de professeure de littérature française au lycée marocain. Diction claire, naturelle, rythme pédagogique fluide avec de légères pauses entre les phrases.',
        Charon: 'Voix masculine humaine, grave, rassurante et claire de professeur de français expérimenté. Lecture posée, académique et très agréable à écouter.',
        Zephyr: 'Voix féminine douce, claire et expressive, ton bienveillant d’une lectrice de livre audio littéraire en français.',
        Puck: 'Voix masculine jeune, vive et très claire, lecture dynamique et captivante d’un résumé de roman pour lycéens.',
      };

      const interaction = await audioAi.interactions.create({
        model: 'gemini-3.8-flash-lite-tts',
        input: [
          {
            type: 'text',
            text: rawText,
            annotations: [
              {
                type: 'speech_metadata',
                style: styleMap[voice] ?? styleMap.Kore,
              },
            ],
          },
        ],
        response_format: {type: 'audio'},
        generation_config: {
          speech_config: [
            {
              language: 'fr-FR',
              voice,
            },
          ],
        },
        store: false,
      });

      const audio = interaction.output_audio;
      if (!audio?.data) {
        res.status(502).json({
          error: 'La synthèse vocale studio n’a renvoyé aucun audio. Réessayez dans un instant.',
        });
        return;
      }

      const wavBuffer = Buffer.from(audio.data, 'base64');
      const mimeType = audio.mime_type || 'audio/wav';
      setCacheEntry(cacheKey, wavBuffer, mimeType);

      res.setHeader('Content-Type', mimeType);
      res.setHeader('Content-Length', String(wavBuffer.length));
      res.setHeader('Cache-Control', 'public, max-age=604800');
      res.setHeader('X-Audio-Cache', 'MISS');
      res.send(wavBuffer);
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      const status =
        msg.includes('429') || msg.includes('RESOURCE_EXHAUSTED')
          ? 429
          : msg.includes('403') || msg.includes('API_KEY_INVALID')
            ? 403
            : 502;
      console.error('[TTS error]', status, msg);
      res.status(status).json({
        error:
          status === 429
            ? 'Limite temporaire atteinte pour la voix studio. Patientez quelques secondes ou réessayez.'
            : 'Impossible de générer la voix studio pour le moment.',
      });
    }
  });

  if (!IS_PROD) {
    const {createServer: createViteServer} = await import('vite');
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
        ws: {server: httpServer},
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`BiblioBac server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
