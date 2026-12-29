# Rockland Grub

Official website for Rockland Grub, developed and maintained by AliNQuality LLC.

**Development:** https://rocklandgrub-development.vercel.app

**Production (untouched):** https://rocklandgrubs.com

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Supabase
- Vercel (development), Apache / Hostinger (legacy production)

## Local Development

Run `npm install`, then `npm test` for notification unit tests and `npm run build` to generate `dist/` with optimized copies of the original photos. Serve `dist/` with a local web server. Vercel applies clean-URL rewrites and serves the serverless endpoints in `api/`.

The development deployment uses a noindex header. Remove this development-only header when preparing a separately reviewed production migration.

## Development Guidelines

- Review `00-DESIGN-SYSTEM.md` before making visual changes.
- Review `CLAUDE.md` for project architecture and implementation history.
- Maintain consistent headers, footers, navigation and styling across all pages.
- Test desktop and mobile layouts before submitting changes.
- Do not modify production database records during development.
- Never commit private credentials or customer information.
- Development changes go directly to this repository’s main branch; do not push to the production repository.

## Database

`supabase-setup.sql` contains the database schema and access policies. Review these policies before deploying changes.

## Ownership

Private client project maintained by AliNQuality LLC. Unauthorized redistribution or reuse is prohibited.