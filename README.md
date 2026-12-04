This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The CMS requires Node.js 22.13+ with `node:sqlite` support (Node.js 24.x is
recommended on Vercel). The application directory is read-only on Vercel, so
SQLite defaults to `sampoerna-cms/sampoerna-cms.sqlite` inside the operating
system's temporary directory when `VERCEL=1`. Local/self-hosted deployments
continue to use `.data/sampoerna-cms.sqlite`.

**Vercel storage is temporary and instance-local.** CMS edits, publications,
sessions, and audit history may disappear after a cold start or redeployment,
and are not shared between function instances. Use this deployment for preview
only; use an external database for a durable, multi-instance CMS. Setting
`CMS_DATABASE_PATH` overrides the default location, but does not make Vercel
storage persistent. Remove an override pointing into `/var/task` or `.data`
before redeploying.

Production CMS login still requires `CMS_EDITOR_PASSWORD`,
`CMS_REVIEWER_PASSWORD`, `CMS_PUBLISHER_PASSWORD`, and `CMS_ADMIN_PASSWORD`
(at least 14 characters each). Demo credentials are not enabled in production.

On Vercel, production authentication uses signed, eight-hour HttpOnly cookies
instead of instance-local SQLite session rows. Each instance resolves the user
and role from its configured accounts. Set `CMS_SESSION_SECRET` to a random
value of at least 32 characters (generate with `openssl rand -hex 32`).
For existing previews without that variable, the signing key is derived from
the four server-only role passwords. Never use the published example passwords
on a publicly accessible deployment. Changing any role password or the secret
invalidates existing signed sessions after redeployment.

Logout clears the browser cookie. Unlike database-backed local sessions,
individual signed cookies cannot be revoked server-side before expiration;
credential/secret rotation invalidates all of them. Durable sessions, shared
rate limiting, content, and audit history require an external database for
production use.

Check database path selection and writable-directory initialization with:

```bash
node --experimental-strip-types --test scripts/test-database-path.mjs
node --experimental-strip-types --test scripts/test-session-token.mjs
```

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
