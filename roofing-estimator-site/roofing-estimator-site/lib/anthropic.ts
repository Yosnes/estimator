import { config } from '@/lib/config';
import type { RoofingEstimateInput } from '@/types/estimate';

export async function draftRoofingNarrative(input: RoofingEstimateInput) {
  if (!config.anthropic.apiKey) {
    return {
      summary: `Roofing ${input.jobType} project at ${input.projectAddress}.`,
      assumptions: [
        'Draft assumptions were generated from defaults because Claude is not configured.'
      ],
      exclusions: [
        'Draft exclusions were generated from defaults because Claude is not configured.'
      ]
    };
  }

  const prompt = `You are helping draft concise proposal language for a roofing contractor.
Return valid JSON only with this schema:
{
  "summary": string,
  "assumptions": string[],
  "exclusions": string[]
}

Context:
- Job type: ${input.jobType}
- Address: ${input.projectAddress}
- Roof material: ${input.roofMaterial}
- Squares: ${input.squares}
- Tear off: ${input.tearOff}
- Notes: ${input.freeNotes || 'None'}

Rules:
- Keep summary under 90 words.
- Assumptions and exclusions should be concise and practical.
- Do not mention AI.
- Do not invent structural conditions.`;

  const res = await fetch('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    headers: {
      'x-api-key': config.anthropic.apiKey,
      'anthropic-version': '2023-06-01',
      'content-type': 'application/json'
    },
    body: JSON.stringify({
      model: config.anthropic.model,
      max_tokens: 1200,
      messages: [{ role: 'user', content: prompt }]
    })
  });

  if (!res.ok) {
    throw new Error(`Anthropic error: ${res.status} ${await res.text()}`);
  }

  const data = await res.json();
  const rawText = data?.content?.[0]?.text;
  return JSON.parse(rawText);
}
