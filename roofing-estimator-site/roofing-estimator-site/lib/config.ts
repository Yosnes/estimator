export const config = {
  appName: process.env.NEXT_PUBLIC_APP_NAME || 'Roofing Estimator Pilot',
  google: {
    clientEmail: process.env.GOOGLE_CLIENT_EMAIL,
    privateKey: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
    driveRootFolderId: process.env.GOOGLE_DRIVE_ROOT_FOLDER_ID,
    sheetsTemplateId: process.env.GOOGLE_SHEETS_TEMPLATE_ID
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY,
    model: process.env.ANTHROPIC_MODEL || 'claude-sonnet-4-20250514'
  },
  pdfService: {
    url: process.env.PDF_SERVICE_URL,
    apiKey: process.env.PDF_SERVICE_API_KEY
  }
};

export function assertEnv() {
  const missing: string[] = [];
  if (!config.google.clientEmail) missing.push('GOOGLE_CLIENT_EMAIL');
  if (!config.google.privateKey) missing.push('GOOGLE_PRIVATE_KEY');
  if (!config.google.driveRootFolderId) missing.push('GOOGLE_DRIVE_ROOT_FOLDER_ID');
  if (!config.pdfService.url) missing.push('PDF_SERVICE_URL');
  if (!config.pdfService.apiKey) missing.push('PDF_SERVICE_API_KEY');
  if (missing.length) {
    throw new Error(`Missing environment variables: ${missing.join(', ')}`);
  }
}
