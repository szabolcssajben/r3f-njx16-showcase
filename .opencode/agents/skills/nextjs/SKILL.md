---
name: nextjs
description: Next.js development with the App Router (Next.js 15+). Covers App Router conventions, Server vs Client Components, routing, metadata, Tailwind v4, CVA component patterns, Motion animations, Prismic CMS integration, and form handling. Use when building or maintaining Next.js App Router projects.
metadata:
  stack: nextjs
  router: app-router
  version: "15+"
---

# Next.js (App Router)

This skill covers Next.js with the **App Router** (`app/` directory). It reflects conventions used in production projects: Tailwind v4, Motion for animation, CVA for component variants, Prismic as CMS, and Formik + Yup for forms.

## Recommended Stack

| Tool                             | Purpose                                                |
| -------------------------------- | ------------------------------------------------------ |
| Next.js 15+                      | Framework (App Router)                                 |
| React 19                         | UI runtime                                             |
| Tailwind CSS v4                  | Utility-first styling (PostCSS plugin, no config file) |
| `motion` (`motion/react`)        | Animations — **not** `framer-motion`                   |
| `class-variance-authority` (CVA) | Component variants                                     |
| `tailwind-merge` + `clsx`        | Safe class merging via `cn()`                          |
| Formik + Yup                     | Form handling and validation                           |
| Prismic + Slice Machine          | Headless CMS (when CMS is needed)                      |
| Nodemailer                       | Server-side email from API routes                      |
| `react-google-recaptcha`         | reCAPTCHA for form protection                          |

## Project Structure

```
my-app/
├── app/
│   ├── layout.js               # Root layout — bare shell
│   ├── globals.css             # Tailwind v4 @theme inline block
│   ├── not-found.js
│   └── (main)/                 # Route group — public routes with Header + Footer
│       ├── layout.js           # Adds <Header /> and <Footer />
│       ├── page.js             # Home (/)
│       ├── about/
│       ├── blog/[slug]/        # CMS-driven detail page
│       ├── blog/[category]/page/[page]/  # Paginated archive
│       └── api/
│           ├── contact/route.js        # Form submission
│           └── revalidate/route.js     # CMS on-demand revalidation
├── components/                 # All UI components
├── slices/                     # Prismic slices (auto-generated index — do not edit)
├── customtypes/                # Prismic custom type schemas
├── data/                       # Static local data modules (nav, metadata defaults, etc.)
├── utils/
│   ├── isProduction.js         # process.env.VERCEL_ENV === "production"
│   └── pageMetadata.js         # Shared metadata builder
├── lib/utils.js                # cn() — clsx + tailwind-merge
├── hooks/                      # Custom React hooks
├── form-schemas/               # Yup schemas + field configs
└── prismicio.js                # Prismic createClient() factory
```

## Path Alias

Use `@/` to reference the project root. Configured in `jsconfig.json` (or `tsconfig.json`):

```json
{ "compilerOptions": { "paths": { "@/*": ["./*"] } } }
```

```js
import Panel from "@/components/Panel";
import { cn } from "@/lib/utils";
import pageMetadata from "@/utils/pageMetadata";
```

## Server vs Client Components

**Default: Server Components** — no directive, can be async, fetch data directly.

```js
// app/(main)/page.js
export default async function Home() {
  const posts = await getPosts();
  return <PostList posts={posts} />;
}
```

**Client Components** — add `"use client"` when using:

- `useState`, `useEffect`, `useRef`, `useInView`
- Browser APIs (scroll, resize, ResizeObserver)
- Motion in-view animations
- Carousels, focus traps, reCAPTCHA

```js
"use client";
import { useState } from "react";
```

> Push `"use client"` as far down the tree as possible. Page-level components should almost always be Server Components.

## Route Groups

Use `(groupName)` folders to share layouts without affecting URLs. The standard pattern is a `(main)` group that wraps all public routes with a Header + Footer layout, while the root `app/layout.js` stays as a bare shell for special routes (e.g. slice simulator, auth pages).

```
app/
├── layout.js           ← bare shell (html, body, font, global css)
└── (main)/
    ├── layout.js       ← adds <Header /> and <Footer />
    ├── page.js         ← /
    └── about/page.js   ← /about
```

## URL Rewrites

Use `next.config.mjs` rewrites to expose clean public URLs while keeping internal route structure flexible:

```js
// next.config.mjs
const nextConfig = {
  async rewrites() {
    return [
      { source: "/blog", destination: "/blog/all/page/1" },
      { source: "/blog/:category", destination: "/blog/:category/page/1" },
    ];
  },
};
export default nextConfig;
```

Always link to the clean public URL (`/blog`), not the internal destination.

## Dynamic Routes

```
app/(main)/blog/[slug]/page.js                    → /blog/my-post
app/(main)/blog/[category]/page/[page]/page.js    → /blog/design/page/2
```

**Next 15 — `params` and `searchParams` are Promises. Always `await` them:**

```js
export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { q } = await searchParams;
}

export async function generateMetadata({ params }) {
  const { slug } = await params;
  // ...
}
```

## Metadata

Create a shared `pageMetadata()` utility in `utils/pageMetadata.js` — do not construct metadata objects inline in pages.

```js
// utils/pageMetadata.js
import isProduction from "@/utils/isProduction";
import { defaultMetadata } from "@/data/metadata";

export default function pageMetadata(title, description, image) {
  const fullTitle = title
    ? `${title} | ${defaultMetadata.suffix}`
    : defaultMetadata.title;
  return {
    title: fullTitle,
    description: description ?? defaultMetadata.description,
    metadataBase: new URL(process.env.SITE_URL ?? "https://example.com"),
    robots: { index: isProduction(), follow: isProduction() },
    openGraph: {
      title: fullTitle,
      description: description ?? defaultMetadata.description,
      images: [{ url: image ?? defaultMetadata.image }],
    },
    twitter: {
      title: fullTitle,
      description: description ?? defaultMetadata.description,
      images: { url: image ?? defaultMetadata.image },
    },
  };
}
```

```js
// Static metadata
export const metadata = pageMetadata("About Us", "Learn about our team.");

// Dynamic metadata (CMS-driven)
export async function generateMetadata({ params }) {
  const { slug } = await params;
  const doc = await getPost(slug);
  return pageMetadata(doc.title, doc.excerpt);
}
```

`isProduction()` checks `process.env.VERCEL_ENV === "production"` so robots are only enabled in production.

## Tailwind CSS v4

No `tailwind.config.js`. All configuration lives in `app/globals.css` via `@theme inline`:

```css
@import "tailwindcss";
@import "tw-animate-css";

@theme inline {
  --font-sans: var(--font-your-font);

  /* Custom colour palette */
  --color-black: #000;
  --color-white: #fff;
  --color-brand: #40d3a1;

  /* Custom type scale */
  --text-xl: 1.5rem;
  --text-2xl: 2rem;

  /* Custom spacing */
  --spacing-240: 60rem;

  /* Custom radius */
  --radius-4xl: 2.5rem;
}
```

Use `cn()` from `@/lib/utils` for conditional/merged classes:

```js
// lib/utils.js
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
export function cn(...inputs) {
  return twMerge(clsx(inputs));
}
```

Use `twMerge()` directly in components that accept a `className` override prop.

## Component Patterns

### CVA variant pattern

All multi-variant components use CVA + `twMerge`:

```js
import { cva } from "class-variance-authority";
import { twMerge } from "tailwind-merge";

const styles = cva("base-classes", {
  variants: {
    theme: {
      light: "bg-white text-black",
      dark: "bg-black text-white",
    },
    size: {
      sm: "text-sm py-2 px-4",
      md: "text-base py-4 px-8",
    },
  },
  compoundVariants: [{ theme: "dark", size: "sm", class: "border-white" }],
});

export default function MyComponent({
  theme = "light",
  size = "md",
  className,
}) {
  return <div className={twMerge(styles({ theme, size }), className)} />;
}
```

### Section wrapper (`Panel`)

A `Panel` component is the standard section primitive — handles theme, padding, and an optional `.container` wrapper. Always use it instead of writing `<section>` directly:

```js
<Panel
  theme="dark" // "light" | "medium" | "dark"
  padding="default" // "default" | "large" | "xl"
  container // wraps children in .container div
  title="Accessible label"
  showTitle // renders title as visible h2
  classNames={{ root: "pt-0", container: "grid md:grid-cols-3 gap-8" }}
>
  {children}
</Panel>
```

### Link button (`ButtonLink`)

```js
<ButtonLink href="/contact" theme="green">
  Get in touch
</ButtonLink>
// theme: "white" (default) | "green" | "green-white"
```

### Submit button (`Button`)

```js
<Button type="submit" disabled={isSubmitting}>
  Send
</Button>
```

## Animation with Motion

Always import from `motion/react`, not `framer-motion`:

```js
import { motion, useInView } from "motion/react";
```

Store reusable animation presets in `data/globals.js`:

```js
// data/globals.js
export const framerTransition = { type: "spring", bounce: 0, duration: 1.5 };

export const fadeIn = {
  hide: { opacity: 0 },
  show: { opacity: 1 },
};

export const fadeUpSmall = {
  hide: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};
```

Standard in-view animation pattern (requires `"use client"`):

```js
"use client";
import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { fadeIn, framerTransition } from "@/data/globals";

export default function AnimatedSection({ children }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });

  return (
    <motion.div
      ref={ref}
      initial="hide"
      animate={isInView ? "show" : "hide"}
      variants={fadeIn}
      transition={framerTransition}
    >
      {children}
    </motion.div>
  );
}
```

## Prismic CMS

### Setup

```js
// prismicio.js
import { createClient as baseCreateClient } from "@prismicio/client";
import { enableAutoPreviews } from "@prismicio/next";
import sm from "./slicemachine.config.json";

export const repositoryName =
  process.env.NEXT_PUBLIC_PRISMIC_ENVIRONMENT || sm.repositoryName;

const routes = [{ type: "post", path: "/blog/:uid" }];

export const createClient = (config = {}) => {
  const client = baseCreateClient(repositoryName, {
    routes,
    fetchOptions:
      process.env.NODE_ENV === "production"
        ? { next: { tags: ["prismic"] }, cache: "force-cache" }
        : { next: { revalidate: 5 } },
    ...config,
  });
  enableAutoPreviews({ client });
  return client;
};
```

**Caching strategy:**

- Production: `force-cache` + `tags: ["prismic"]` → ISR via tag-based revalidation
- Development: `revalidate: 5` → fresh content every 5 seconds

### Querying

```js
import { createClient } from "@/prismicio";
import { filter } from "@prismicio/client";

const client = createClient();

// Single document by UID
const doc = await client.getByUID("post", slug);

// Collection with pagination and filtering
const docs = await client.getByType("post", {
  page: 1,
  pageSize: 12,
  orderings: [{ field: "my.post.published_date", direction: "desc" }],
  filters: [filter.at("document.tags", ["Design"])],
});
```

### On-demand Revalidation

```js
// app/api/revalidate/route.js
import { NextResponse } from "next/server";
import { revalidateTag } from "next/cache";

export async function POST() {
  revalidateTag("prismic");
  return NextResponse.json({ revalidated: true, now: Date.now() });
}
```

Configure this URL as a webhook in Prismic so content publishes trigger revalidation.

### Rendering CMS pages

```js
import { createClient, repositoryName } from "@/prismicio";
import { components } from "@/slices";
import { PrismicPreview } from "@prismicio/next";
import { PrismicRichText, PrismicText, SliceZone } from "@prismicio/react";
import * as prismic from "@prismicio/client";

export default async function PostPage({ params }) {
  const { slug } = await params;
  const client = createClient();
  const doc = await client.getByUID("post", slug);

  return (
    <PrismicPreview repositoryName={repositoryName}>
      <h1>
        <PrismicText field={doc.data.title} />
      </h1>
      {prismic.isFilled.richText(doc.data.excerpt) && (
        <PrismicRichText field={doc.data.excerpt} />
      )}
      <SliceZone slices={doc.data.slices} components={components} />
    </PrismicPreview>
  );
}
```

Always wrap Prismic-driven pages with `<PrismicPreview>` to support draft previews.

### Slices

Slices live in `slices/`. The `slices/index.js` registry is auto-generated by Slice Machine — do not edit it by hand. Add new slices via `yarn slicemachine`.

```js
// slices/MySlice/index.js
import { PrismicRichText, PrismicText } from "@prismicio/react";

const MySlice = ({ slice }) => (
  <section>
    <PrismicText field={slice.primary.title} />
    <PrismicRichText field={slice.primary.body} />
  </section>
);

export default MySlice;
```

The Slice Simulator page (`/slice-simulator`) should live outside the `(main)` route group so it renders without the site Header/Footer.

## Forms

Use Formik + Yup. Define field schemas in a `form-schemas/` directory. The `WebForm` component handles submission, reCAPTCHA, and success/error states.

```js
// form-schemas/ContactForm.js
import * as Yup from "yup";

export const FormSchema = Yup.object({
  name: Yup.string().required(),
  email: Yup.string().email().required(),
});
export const initialValues = { name: "", email: "" };
export const fields = [
  { name: "name", label: "Name", type: "text" },
  { name: "email", label: "Email", type: "email" },
];
```

```js
<WebForm
  id="contact"
  schema={FormSchema}
  fields={fields}
  initialValues={initialValues}
  url="/api/contact"
  successMessage="Thanks for getting in touch!"
/>
```

The API route should validate reCAPTCHA (minimum score threshold: 0.8) before processing:

```js
// app/api/contact/route.js
export async function POST(request) {
  const data = await request.json();
  const captcha = await verifyCaptcha(data.captcha_token); // score >= 0.8
  if (!captcha.success) return new Response("Invalid captcha", { status: 400 });
  // send email via Nodemailer...
}
```

## Fonts

Load fonts via `next/font/google` in the root layout and expose as CSS variables for Tailwind:

```js
// app/layout.js
import { DM_Sans } from "next/font/google";

const font = DM_Sans({ variable: "--font-sans", subsets: ["latin"] });

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className={`${font.variable} font-sans antialiased`}>
        {children}
      </body>
    </html>
  );
}
```

Map in `@theme inline`: `--font-sans: var(--font-sans);`

## Image Optimization

Use `next/image`. Import static assets to get auto-inferred dimensions:

```js
import HeroImage from "@/public/images/hero.jpg";
import Logo from "@/public/images/logo.svg";

<Image src={HeroImage} alt="Hero" />              // dimensions inferred
<Image src="/icons/arrow.svg" width={24} height={24} alt="" />  // explicit for public/ references
```

Add `priority` to above-the-fold / LCP images.

## Static Data (`data/`)

Keep local/static data in a `data/` directory as plain JS modules:

- `globals.js` — nav arrays, animation presets, site-wide constants
- `metadata.js` — `defaultMetadata` (title, description, fallback OG image)
- Other entity files (`team.js`, `projects.js`, etc.) — static content arrays

## Environment Variables

```bash
# Site
SITE_URL=https://example.com           # metadataBase in pageMetadata()
VERCEL_ENV=production                  # set by Vercel — controls robots indexing

# Prismic
NEXT_PUBLIC_PRISMIC_ENVIRONMENT=my-repo  # optional staging override

# Forms
NEXT_PUBLIC_RECAPTCHA_SITEKEY=...
RECAPTCHA_SECRET=...

# Email (Nodemailer)
SMTP_HOST=...
SMTP_PORT=...
SMTP_USER=...
SMTP_PASS=...
```

## Breaking Changes: Next 15

| Change                    | Before (Next 14)   | After (Next 15+)           |
| ------------------------- | ------------------ | -------------------------- |
| `params` / `searchParams` | Synchronous object | **Promise** — must `await` |
| `cookies()` / `headers()` | Synchronous        | **Promise** — must `await` |
| Fetch caching default     | Cached by default  | **Not cached** by default  |

```js
// Always await params in both the page component and generateMetadata
export default async function Page({ params, searchParams }) {
  const { slug } = await params;
  const { page } = await searchParams;
}
```
