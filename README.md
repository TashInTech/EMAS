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

## Seller listings and Cloudflare R2

- Copy `.env.example` to `.env.local` and configure MongoDB and Better Auth as usual.
- For photo uploads, create an R2 bucket and an R2 API token with object read/write permissions. Set `CLOUDFLARE_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, and `R2_BUCKET_NAME` in `.env.local`.
- Enable the bucket's public development URL or connect a custom domain, then set its base URL (without a trailing slash) as `R2_PUBLIC_BASE_URL`. Keep credentials server-side; never prefix them with `NEXT_PUBLIC_`.
- Sellers sign in, submit details and photos at `/seller/new`, and listings stay hidden until an administrator approves them in `/admin`.
- To grant an account admin access, use the Better Auth admin role for that user. The dashboard and review actions verify that role on the server.
- Sample catalog asking prices are editable in `lib/marketplace/listings.ts`; verify vehicle year, mileage, condition and market value before treating sample inventory as a live offer.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
