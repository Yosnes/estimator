import { docs_v1, drive_v3, sheets_v4 } from '@googleapis/drive';
import { google } from 'googleapis';
import { config } from '@/lib/config';
import type { EstimateSummary, RoofingEstimateInput } from '@/types/estimate';

function getAuth() {
  if (!config.google.clientEmail || !config.google.privateKey) {
    throw new Error('Google service account is not configured.');
  }
  return new google.auth.JWT({
    email: config.google.clientEmail,
    key: config.google.privateKey,
    scopes: [
      'https://www.googleapis.com/auth/drive',
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/documents'
    ]
  });
}

function drive() {
  return google.drive({ version: 'v3', auth: getAuth() });
}

function sheets() {
  return google.sheets({ version: 'v4', auth: getAuth() });
}

export async function ensureProjectFolder(projectName: string) {
  const d = drive();
  const rootId = config.google.driveRootFolderId;
  if (!rootId) throw new Error('GOOGLE_DRIVE_ROOT_FOLDER_ID is missing.');

  const folderName = projectName.trim();
  const list = await d.files.list({
    q: `'${rootId}' in parents and mimeType='application/vnd.google-apps.folder' and name='${folderName.replace(/'/g, "\\'")}' and trashed=false`,
    fields: 'files(id,name)'
  });

  const existing = list.data.files?.[0];
  if (existing?.id) return existing.id;

  const created = await d.files.create({
    requestBody: {
      name: folderName,
      mimeType: 'application/vnd.google-apps.folder',
      parents: [rootId]
    },
    fields: 'id'
  });

  if (!created.data.id) throw new Error('Failed to create Drive folder.');
  return created.data.id;
}

export async function uploadSubmissionFiles(folderId: string, files: { name: string; mimeType: string; data: Buffer }[]) {
  const d = drive();
  const uploaded: { id?: string | null; name: string; webViewLink?: string | null }[] = [];

  for (const file of files) {
    const result = await d.files.create({
      requestBody: {
        name: file.name,
        parents: [folderId]
      },
      media: {
        mimeType: file.mimeType,
        body: ReadableFromBuffer(file.data)
      },
      fields: 'id,name,webViewLink'
    });

    uploaded.push({
      id: result.data.id,
      name: result.data.name || file.name,
      webViewLink: result.data.webViewLink
    });
  }

  return uploaded;
}

export async function createEstimateSheet(input: RoofingEstimateInput, estimate: EstimateSummary, folderId: string) {
  const s = sheets();
  const spreadsheet = await s.spreadsheets.create({
    requestBody: {
      properties: { title: `${input.projectName} - Roofing Estimate` },
      sheets: [{ properties: { title: 'Estimate' } }]
    }
  });

  const spreadsheetId = spreadsheet.data.spreadsheetId;
  if (!spreadsheetId) throw new Error('Failed to create spreadsheet.');

  await s.spreadsheets.values.update({
    spreadsheetId,
    range: 'Estimate!A1:H50',
    valueInputOption: 'RAW',
    requestBody: {
      values: [
        ['Project', input.projectName],
        ['Client', input.clientName],
        ['Address', input.projectAddress],
        [],
        ['Code', 'Description', 'Category', 'Unit', 'Quantity', 'Unit Cost', 'Line Total'],
        ...estimate.lines.map((line) => [line.code, line.description, line.category, line.unit, line.quantity, line.unitCost, line.totalCost]),
        [],
        ['Direct Cost', estimate.directCost],
        ['Overhead', estimate.overheadAmount],
        ['Contingency', estimate.contingencyAmount],
        ['Sell Price', estimate.sellPrice]
      ]
    }
  });

  const d = drive();
  await d.files.update({
    fileId: spreadsheetId,
    addParents: folderId,
    removeParents: 'root',
    fields: 'id, webViewLink'
  });

  return `https://docs.google.com/spreadsheets/d/${spreadsheetId}/edit`;
}

function ReadableFromBuffer(buffer: Buffer) {
  const { Readable } = require('stream');
  return Readable.from(buffer);
}
