import 'dotenv/config';
import express from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import { SMART_CATALOG } from './src/data/catalog.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;

function getAiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error('GEMINI_API_KEY is not configured in environment secrets.');
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
}

function cosineSimilarity(a: number[], b: number[]): number {
  if (a.length === 0 || b.length === 0 || a.length !== b.length) return 0;
  let dot = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < a.length; i++) {
    dot += a[i] * b[i];
    normA += a[i] * a[i];
    normB += b[i] * b[i];
  }
  const denom = Math.sqrt(normA) * Math.sqrt(normB);
  return denom === 0 ? 0 : dot / denom;
}

const catalogVectorCache = new Map<string, number[]>();

async function ensureCatalogEmbeddings(ai: GoogleGenAI): Promise<void> {
  const missing = SMART_CATALOG.filter((item) => !catalogVectorCache.has(item.id));
  if (missing.length === 0) return;

  // Compute multimodal embeddings (text + wallpaper image where applicable) in parallel batches
  const batchSize = 5;
  for (let i = 0; i < missing.length; i += batchSize) {
    const batch = missing.slice(i, i + batchSize);
    await Promise.all(
      batch.map(async (item) => {
        const parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }> = [
          { text: item.searchDocument },
        ];

        if (item.imagePath) {
          const cleanRel = item.imagePath.replace(/^\//, '');
          const absImgPath = path.resolve(__dirname, cleanRel);
          if (fs.existsSync(absImgPath)) {
            const imgBytes = fs.readFileSync(absImgPath).toString('base64');
            parts.push({
              inlineData: {
                data: imgBytes,
                mimeType: 'image/jpeg',
              },
            });
          }
        }

        const res = await ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: [{ role: 'user', parts }],
        });

        const vec = res.embeddings?.[0]?.values;
        if (vec && vec.length > 0) {
          catalogVectorCache.set(item.id, vec);
        }
      })
    );
  }
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '15mb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, catalogCount: SMART_CATALOG.length });
  });

  app.post('/api/smart-match', async (req, res) => {
    try {
      const { query, imageBase64, imageMimeType, audioBase64, audioMimeType, kindFilter } = req.body as {
        query?: string;
        imageBase64?: string;
        imageMimeType?: string;
        audioBase64?: string;
        audioMimeType?: string;
        kindFilter?: string;
      };

      const parts: Array<{ text?: string; inlineData?: { data: string; mimeType: string } }> = [];
      if (query && query.trim().length > 0) {
        parts.push({ text: query.trim() });
      }
      if (imageBase64 && imageMimeType) {
        parts.push({
          inlineData: {
            data: imageBase64,
            mimeType: imageMimeType,
          },
        });
      }
      if (audioBase64 && audioMimeType) {
        parts.push({
          inlineData: {
            data: audioBase64,
            mimeType: audioMimeType,
          },
        });
      }

      if (parts.length === 0) {
        res.status(400).json({ error: 'Provide a search query, image, or audio clip to match.' });
        return;
      }

      const ai = getAiClient();

      // Embed query and catalog concurrently
      const [queryRes] = await Promise.all([
        ai.models.embedContent({
          model: 'gemini-embedding-2',
          contents: [{ role: 'user', parts }],
        }),
        ensureCatalogEmbeddings(ai),
      ]);

      const queryVector = queryRes.embeddings?.[0]?.values;
      if (!queryVector || queryVector.length === 0) {
        res.status(502).json({ error: 'Embedding model returned an empty vector.' });
        return;
      }

      const candidates =
        kindFilter && kindFilter !== 'all'
          ? SMART_CATALOG.filter((item) => item.kind === kindFilter)
          : SMART_CATALOG;

      const ranked = candidates
        .map((item) => {
          const itemVector = catalogVectorCache.get(item.id) ?? [];
          const similarity = cosineSimilarity(queryVector, itemVector);
          return {
            ...item,
            similarity,
          };
        })
        .sort((a, b) => b.similarity - a.similarity);

      res.json({
        model: 'gemini-embedding-2',
        dimensions: queryVector.length,
        results: ranked,
      });
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Failed to compute semantic embeddings.';
      console.error('[smart-match error]', err);
      res.status(500).json({ error: message });
    }
  });

  if (process.env.NODE_ENV !== 'production') {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Aether Shell server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
