# Roofing Estimator Pilot

A starter Next.js project for a roofing-only estimate intake workflow.

## What this starter includes

- Roofing-specific intake form
- File upload support
- Google Drive upload stubs / implementation
- Google Sheets draft estimate generation
- Railway PDF service integration stub
- Claude integration for summary / assumptions / exclusions
- Deterministic roofing pricing logic in TypeScript

## Recommended architecture

1. User submits roofing form and uploads files
2. Files are stored in a project-specific Google Drive folder
3. Pricing logic generates estimate line items and sell price
4. Google Sheets draft is created for internal review
5. Railway PDF service renders branded proposal PDF
6. PDF is uploaded to the same project folder

## Before you run it

1. Copy `.env.example` to `.env.local`
2. Add Google service account credentials with Drive / Sheets / Docs scopes
3. Set the Google Drive root folder ID
4. Set your Railway PDF service URL and API key
5. Add Anthropic credentials if you want AI-generated summary text

## Development

```bash
npm install
npm run dev
```

Open `http://localhost:3000`

## Important notes

- Pricing values in `lib/pricing.ts` are starter values only
- The current implementation creates a new spreadsheet per project submission
- PDF generation expects a Railway service endpoint at `/render/roofing-estimate`
- Claude is used for narrative drafting only, not final price calculation

## Next recommended steps

- Replace starter pricing with the contractor's real pricing sheet
- Add Drive subfolder structure for uploads / drafts / approved
- Add admin dashboard or submission log
- Add PDF template versioning
- Add auth if this moves beyond pilot use
