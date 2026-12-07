# Rockland Grub

Official website for Rockland Grub, developed and maintained by AliNQuality LLC.

**Production:** https://rocklandgrubs.com

## Technology Stack

- HTML5
- CSS3
- Vanilla JavaScript
- Supabase
- Apache / Hostinger

## Local Development

This project is a static website and does not require a build process or dependency installation.

Use a local web server for development. Apache with rewrite support is recommended for testing production-style clean URLs.

## Development Guidelines

- Review `00-DESIGN-SYSTEM.md` before making visual changes.
- Review `CLAUDE.md` for project architecture and implementation history.
- Maintain consistent headers, footers, navigation and styling across all pages.
- Test desktop and mobile layouts before submitting changes.
- Do not modify production database records during development.
- Never commit private credentials or customer information.
- Submit changes through pull requests for review.

## Database

`supabase-setup.sql` contains the database schema and access policies. Review these policies before deploying changes.

## Ownership

Private client project maintained by AliNQuality LLC. Unauthorized redistribution or reuse is prohibited.