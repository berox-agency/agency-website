# Berox

Website for Berox, an Egypt-based software agency. Built with Next.js, next-intl (English and Arabic), Tailwind CSS and GSAP.

## Requirements

Node.js 22 or newer.

## Scripts

```bash
npm install
npm run dev
npm run build
npm run start
npx eslint src
```

## Environment variables

- `NEXT_PUBLIC_SITE_URL`: the public site URL, for example `https://berox-agency.com`.
- `RESEND_API_KEY`: API key from resend.com. Required for the contact form.
- `CONTACT_TO`: inbox that receives form messages. Defaults to the email in `src/config/site.js`.
- `CONTACT_FROM`: sender shown on the email, for example `Berox Website <contact@your-domain.com>`. Defaults to Resend's test sender, which can only deliver to the email you signed up to Resend with.
- `ALLOW_INDEXING`: set to `true` on the production site only. Preview deploys stay blocked from search engines.
