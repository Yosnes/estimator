import { NextResponse } from 'next/server';
import { z } from 'zod';
import { assertEnv } from '@/lib/config';
import { draftRoofingNarrative } from '@/lib/anthropic';
import { ensureProjectFolder, uploadSubmissionFiles, createEstimateSheet } from '@/lib/google';
import { renderEstimatePdf } from '@/lib/pdf';
import { buildRoofingEstimate } from '@/lib/pricing';
import type { RoofingEstimateInput } from '@/types/estimate';

const schema = z.object({
  clientName: z.string().min(1),
  clientEmail: z.string().email(),
  clientPhone: z.string().optional(),
  projectName: z.string().min(1),
  projectAddress: z.string().min(1),
  jobType: z.enum(['replacement', 'repair', 'inspection', 'other']),
  roofMaterial: z.enum(['architectural_asphalt', 'premium_asphalt', 'metal', 'tile', 'tpo', 'modified_bitumen']),
  squares: z.coerce.number().positive(),
  pitchMultiplierBand: z.enum(['low', 'medium', 'steep', 'very_steep']),
  stories: z.coerce.number().int().min(1).max(3),
  tearOff: z.enum(['yes', 'no']),
  deckingRepairAllowanceSheets: z.coerce.number().min(0),
  underlaymentType: z.enum(['synthetic', 'felt_15', 'felt_30', 'ice_water']),
  ridgeVentLinearFeet: z.coerce.number().min(0),
  dripEdgeLinearFeet: z.coerce.number().min(0),
  flashingCount: z.coerce.number().min(0),
  skylightCount: z.coerce.number().min(0),
  chimneyFlashing: z.enum(['yes', 'no']),
  disposalNeeded: z.enum(['yes', 'no']),
  accessComplexity: z.enum(['easy', 'standard', 'difficult']),
  freeNotes: z.string().optional().default('')
});

export async function POST(request: Request) {
  try {
    assertEnv();
    const formData = await request.formData();
    const parsed = schema.parse(Object.fromEntries(formData.entries()));

    const input: RoofingEstimateInput = {
      clientName: parsed.clientName,
      clientEmail: parsed.clientEmail,
      clientPhone: parsed.clientPhone,
      projectName: parsed.projectName,
      projectAddress: parsed.projectAddress,
      jobType: parsed.jobType,
      roofMaterial: parsed.roofMaterial,
      squares: parsed.squares,
      pitchMultiplierBand: parsed.pitchMultiplierBand,
      stories: parsed.stories as 1 | 2 | 3,
      tearOff: parsed.tearOff === 'yes',
      deckingRepairAllowanceSheets: parsed.deckingRepairAllowanceSheets,
      underlaymentType: parsed.underlaymentType,
      ridgeVentLinearFeet: parsed.ridgeVentLinearFeet,
      dripEdgeLinearFeet: parsed.dripEdgeLinearFeet,
      flashingCount: parsed.flashingCount,
      skylightCount: parsed.skylightCount,
      chimneyFlashing: parsed.chimneyFlashing === 'yes',
      disposalNeeded: parsed.disposalNeeded === 'yes',
      accessComplexity: parsed.accessComplexity,
      freeNotes: parsed.freeNotes || ''
    };

    const folderId = await ensureProjectFolder(parsed.projectName);

    const attachments = formData.getAll('attachments').filter((value): value is File => value instanceof File && value.size > 0);
    const fileBuffers = await Promise.all(
      attachments.map(async (file) => ({
        name: file.name,
        mimeType: file.type || 'application/octet-stream',
        data: Buffer.from(await file.arrayBuffer())
      }))
    );

    const uploaded = await uploadSubmissionFiles(folderId, fileBuffers);
    const estimate = buildRoofingEstimate(input);
    const narrative = await draftRoofingNarrative(input);
    const sheetUrl = await createEstimateSheet(input, estimate, folderId);
    const pdfBuffer = await renderEstimatePdf({
      input,
      estimate,
      narrative
    });

    await uploadSubmissionFiles(folderId, [
      {
        name: `${parsed.projectName} - Proposal Draft.pdf`,
        mimeType: 'application/pdf',
        data: pdfBuffer
      }
    ]);

    return NextResponse.json({
      ok: true,
      projectName: parsed.projectName,
      folderId,
      sheetUrl,
      uploadedFiles: uploaded.length
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      {
        ok: false,
        error: error instanceof Error ? error.message : 'Unexpected error'
      },
      { status: 500 }
    );
  }
}
