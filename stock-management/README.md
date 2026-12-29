# Techno Stock Management

Separate employee item-request website for Techno Engineering Solutions.

## Features
- Username + password sign-in for Admin and Employees
- Admin-managed product catalogue (100+ products supported)
- Product photos uploaded to private Supabase Storage
- Employees submit item requests with quantities and notes
- Admin reviews, approves, rejects or completes requests
- Employee request history
- Admin can create employee accounts from the dashboard

## Local setup
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env.local`.
4. Run `npm run dev`.

## Cloudflare Pages
Create a separate Pages project using this repository:
- Root directory: `stock-management`
- Build command: `npm run build`
- Build output: `dist`
- Environment variables: values from `.env.example`

Supabase project: `jausheeikzmhneekflwx`.
Never add a service-role key to frontend environment variables.
