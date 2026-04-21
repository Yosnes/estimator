import { config } from '@/lib/config';
import type { EstimateSummary, RoofingEstimateInput } from '@/types/estimate';

export async function renderEstimatePdf(payload: {
  input: RoofingEstimateInput;
  estimate: EstimateSummary;
  narrative: { summary: string; assumptions: string[]; exclusions: string[] };
}) {
  const { url, apiKey } = config.pdfService;
  if (!url || !apiKey) {
    throw new Error('PDF service is not configured.');
  }

  const res = await fetch(`${url.replace(/\/$/, '')}/render/roofing-estimate`, {
    method: 'POST',
    headers: {
      'content-type': 'application/json',
      'x-api-key': apiKey
    },
    body: JSON.stringify(payload)
  });

  if (!res.ok) {
    throw new Error(`PDF service error: ${res.status} ${await res.text()}`);
  }

  return Buffer.from(await res.arrayBuffer());
}
