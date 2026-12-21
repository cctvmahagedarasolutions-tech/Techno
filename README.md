# Techno Warranty Management

Admin-only responsive warranty management app for Techno Engineering Solutions.

## Stack
- React + Vite
- Supabase Auth, Postgres and private Storage
- Cloudflare Pages deployment target

## Local setup
1. Install Node.js 20.19+ or 22.12+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Set `VITE_SUPABASE_URL` and `VITE_SUPABASE_PUBLISHABLE_KEY`.
5. Run `npm run dev`.

## Supabase
This app expects the existing Techno Warranty Supabase project and tables:
`admin_profiles`, `products`, `counterparties`, `warranty_records`,
`warranty_claims`, and `document_attachments`, plus the private
`warranty-documents` bucket.

Only authenticated users with a row in `admin_profiles` can enter the app.
The frontend uses the publishable key only. Never put a service-role or secret
key in a browser environment variable.

## Cloudflare Pages
Build command: `npm run build`
Build output directory: `dist`
Set the two VITE_ environment variables in the Pages project.

## Current build scope
- Admin login and admin-profile gate
- Dashboard counts
- Warranty record registration (sales and purchases)
- Search by item, code, serial, invoice and counterparty
- Private PDF/image uploads and per-record document history
- PDF/image preview via short-lived signed URLs

Claims editing, product master defaults, reporting/export, QR certificates,
and expiry notifications are planned follow-up features.