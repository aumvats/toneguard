import { type NextRequest } from 'next/server';
import type { ToxicityScores } from '@/types/analysis';
import { TOXICITY_ATTRIBUTES } from '@/types/analysis';

export const maxDuration = 60;

async function analyzeMessage(
  message: string,
  language: string,
  apiKey: string
): Promise<ToxicityScores> {
  const requestedAttributes: Record<string, object> = {};
  for (const attr of TOXICITY_ATTRIBUTES) {
    requestedAttributes[attr] = {};
  }

  const res = await fetch(
    `https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze?key=${apiKey}`,
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        comment: { text: message },
        requestedAttributes,
        languages: [language],
      }),
    }
  );

  if (!res.ok) {
    const statusText = res.statusText || 'Unknown error';
    throw new Error(`Perspective API error: ${res.status} ${statusText}`);
  }

  const data = await res.json();
  const scores: Record<string, number> = {};

  for (const attr of TOXICITY_ATTRIBUTES) {
    scores[attr] = data.attributeScores?.[attr]?.summaryScore?.value ?? 0;
  }

  return scores as unknown as ToxicityScores;
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function POST(request: NextRequest) {
  const apiKey = process.env.PERSPECTIVE_API_KEY;

  const body = await request.json();
  const messages: string[] = body.messages ?? [];
  const language: string = body.language ?? 'en';

  if (messages.length === 0) {
    return new Response(JSON.stringify({ error: 'No messages provided' }), {
      status: 400,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  const encoder = new TextEncoder();
  let consecutiveErrors = 0;

  const stream = new ReadableStream({
    async start(controller) {
      function send(event: string, data: object) {
        controller.enqueue(
          encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
        );
      }

      for (let i = 0; i < messages.length; i++) {
        const message = messages[i].trim();

        if (!message) {
          send('row', {
            index: i,
            scores: null,
            error: 'Empty message',
          });
          continue;
        }

        if (!apiKey) {
          // No API key — return mock scores for development
          const mockScores: ToxicityScores = {
            TOXICITY: Math.random() * 0.4,
            SEVERE_TOXICITY: Math.random() * 0.2,
            INSULT: Math.random() * 0.3,
            PROFANITY: Math.random() * 0.25,
            THREAT: Math.random() * 0.15,
            IDENTITY_ATTACK: Math.random() * 0.1,
          };
          send('row', { index: i, scores: mockScores, error: null });
          await delay(100); // Fast for dev
          continue;
        }

        try {
          const scores = await analyzeMessage(message, language, apiKey);
          send('row', { index: i, scores, error: null });
          consecutiveErrors = 0;
        } catch (err: unknown) {
          const errorMsg =
            err instanceof Error ? err.message : 'Could not analyze';
          send('row', { index: i, scores: null, error: errorMsg });
          consecutiveErrors++;

          if (consecutiveErrors >= 3) {
            send('fatal', {
              message:
                'Analysis temporarily unavailable. Please try again.',
            });
            controller.close();
            return;
          }
        }

        // Enforce 1 QPS rate limit for real API
        if (apiKey && i < messages.length - 1) {
          await delay(1000);
        }
      }

      send('complete', {
        analyzed: messages.length,
      });
      controller.close();
    },
  });

  return new Response(stream, {
    headers: {
      'Content-Type': 'text/event-stream',
      'Cache-Control': 'no-cache',
      Connection: 'keep-alive',
    },
  });
}
