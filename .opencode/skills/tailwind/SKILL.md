---
name: tailwind
description: Tailwind CSS utility-first styling covering both Tailwind 3 (config-based) and Tailwind 4 (CSS-first). Includes responsive design, dark mode, custom themes, component patterns, and integration with Sage/WordPress and Next.js. Use when styling with Tailwind CSS or configuring a Tailwind setup.
metadata:
  type: styling
  versions: "3, 4"
---

# Tailwind CSS

Tailwind is a utility-first CSS framework. This skill covers both **Tailwind 4** (current, CSS-first config) and **Tailwind 3** (legacy, `tailwind.config.js`).

## Tailwind 4 vs Tailwind 3

| Feature          | Tailwind 3                            | Tailwind 4                        |
| ---------------- | ------------------------------------- | --------------------------------- |
| Config           | `tailwind.config.js`                  | CSS `@theme` block                |
| CSS entry        | `@tailwind base/components/utilities` | `@import "tailwindcss"`           |
| Content scanning | `content: [...]` in config            | `@source` directives              |
| Custom tokens    | `extend.colors` etc.                  | CSS custom properties in `@theme` |
| JIT              | Always on                             | Always on                         |

---

## Tailwind 4 Setup (Current)

### Install

```bash
npm install tailwindcss @tailwindcss/vite
# or with PostCSS:
npm install tailwindcss @tailwindcss/postcss
```

### CSS Entry File (app.css)

```css
@import "tailwindcss" theme(static);

/* Tell Tailwind where to scan for class names */
@source "../views/";
@source "../../app/";

/* Define custom design tokens */
@theme {
  --color-brand-primary: #3b5bdb;
  --color-brand-secondary: #7048e8;
  --color-brand-accent: #f59e0b;

  --font-family-sans: "Inter", ui-sans-serif, system-ui, sans-serif;
  --font-family-heading: "Cal Sans", ui-sans-serif;

  --font-size-xs: 0.75rem;
  --font-size-sm: 0.875rem;
  --font-size-base: 1rem;
  --font-size-lg: 1.125rem;
  --font-size-xl: 1.25rem;
  --font-size-2xl: 1.5rem;
  --font-size-3xl: 1.875rem;

  --spacing-section: 5rem;
  --radius-card: 0.75rem;
}
```

### Using Theme Tokens

```html
<!-- Custom tokens become utilities automatically -->
<div class="bg-brand-primary text-white rounded-card p-8">
  <h2 class="font-heading text-3xl">Title</h2>
</div>
```

---

## Tailwind 3 Setup (Legacy)

### tailwind.config.js

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./resources/views/**/*.blade.php",
    "./resources/js/**/*.{js,ts,jsx,tsx}",
    "./app/**/*.php",
  ],
  theme: {
    extend: {
      colors: {
        brand: {
          primary: "#3B5BDB",
          secondary: "#7048E8",
        },
      },
      fontFamily: {
        sans: ["Inter", ...defaultTheme.fontFamily.sans],
      },
      borderRadius: {
        card: "0.75rem",
      },
    },
  },
  plugins: [require("@tailwindcss/typography"), require("@tailwindcss/forms")],
};
```

### CSS Entry (Tailwind 3)

```css
@tailwind base;
@tailwind components;
@tailwind utilities;
```

---

## Core Utility Patterns

### Layout

```html
<!-- Flexbox -->
<div class="flex items-center justify-between gap-4">
  <div class="flex flex-col gap-2">
    <div class="flex flex-wrap gap-3">
      <!-- Grid -->
      <div class="grid grid-cols-3 gap-6">
        <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          <div class="grid grid-cols-12">
            <aside class="col-span-3">...</aside>
            <main class="col-span-9">...</main>
          </div>

          <!-- Container -->
          <div class="container mx-auto px-4"></div>
        </div>
      </div>
    </div>
  </div>
</div>
```

### Spacing

```html
<!-- Padding -->
<div class="p-4">
  <!-- all sides: 1rem -->
  <div class="px-6 py-4">
    <!-- x: 1.5rem, y: 1rem -->
    <div class="pt-8 pb-4">
      <!-- top/bottom individually -->

      <!-- Margin -->
      <div class="mt-8 mb-4">
        <div class="mx-auto">
          <!-- center horizontally -->
          <div class="ml-auto"><!-- push right --></div>
        </div>
      </div>
    </div>
  </div>
</div>
```

### Typography

```html
<h1 class="text-4xl font-bold tracking-tight text-gray-900">
  <p class="text-base text-gray-600 leading-relaxed">
    <a class="text-brand-primary hover:underline font-medium">
      <span class="text-sm text-gray-400 uppercase tracking-widest">
        <!-- Prose (for rich content) -->
        <div class="prose prose-lg prose-gray max-w-none">
          {{ $content }}
        </div></span
      ></a
    >
  </p>
</h1>
```

### Colours

```html
<!-- Background + text -->
<div class="bg-white text-gray-900">
  <div class="bg-gray-50 text-gray-700">
    <div class="bg-brand-primary text-white">
      <!-- Border -->
      <div class="border border-gray-200 rounded-lg">
        <div class="ring-2 ring-brand-primary ring-offset-2"></div>
      </div>
    </div>
  </div>
</div>
```

### Responsive Design

```html
<!-- Mobile-first breakpoints -->
<!-- sm: 640px, md: 768px, lg: 1024px, xl: 1280px, 2xl: 1536px -->

<div class="text-sm md:text-base lg:text-lg">
  <div class="hidden md:block">
    <!-- hidden on mobile, visible md+ -->
    <div class="block md:hidden">
      <!-- visible on mobile only -->
      <div class="grid-cols-1 md:grid-cols-2 lg:grid-cols-4">
        <div class="px-4 md:px-8 lg:px-16"></div>
      </div>
    </div>
  </div>
</div>
```

### States

```html
<!-- Hover, focus, active -->
<button
  class="bg-brand-primary hover:bg-brand-primary/90 active:scale-95 transition"
>
  <input
    class="border-gray-300 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20"
  />
  <a class="text-gray-600 hover:text-brand-primary transition-colors">
    <!-- Disabled -->
    <button class="disabled:opacity-50 disabled:cursor-not-allowed">
      <!-- Group hover -->
      <div class="group">
        <h3 class="text-gray-900 group-hover:text-brand-primary transition">
          Title
        </h3>
      </div>
    </button></a
  >
</button>
```

### Dark Mode

```html
<div class="bg-white dark:bg-gray-900 text-gray-900 dark:text-gray-100">
  <p class="text-gray-600 dark:text-gray-400"></p>
  <div class="border-gray-200 dark:border-gray-700"></div>
</div>
```

---

## Component Patterns

### Button

```html
<!-- Primary -->
<button
  class="inline-flex items-center gap-2 px-4 py-2 bg-brand-primary text-white text-sm font-medium rounded-lg hover:bg-brand-primary/90 active:scale-95 transition focus:outline-none focus:ring-2 focus:ring-brand-primary focus:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none"
>
  Submit
</button>

<!-- Secondary/Outline -->
<button
  class="inline-flex items-center gap-2 px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50 transition focus:outline-none focus:ring-2 focus:ring-gray-400"
>
  Cancel
</button>
```

### Card

```html
<article
  class="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
>
  <div class="aspect-video relative">
    <img class="w-full h-full object-cover" src="..." alt="..." />
  </div>
  <div class="p-6">
    <h3 class="text-lg font-semibold text-gray-900 mb-2">Title</h3>
    <p class="text-gray-600 text-sm leading-relaxed">Description text</p>
  </div>
</article>
```

### Form Field

```html
<div class="space-y-1.5">
  <label class="block text-sm font-medium text-gray-700" for="email">
    Email address
  </label>
  <input
    class="block w-full rounded-lg border border-gray-300 px-3 py-2 text-sm placeholder-gray-400 shadow-sm focus:border-brand-primary focus:outline-none focus:ring-2 focus:ring-brand-primary/20"
    type="email"
    id="email"
    name="email"
  />
  <p class="text-xs text-red-500">Error message here</p>
</div>
```

### Badge / Pill

```html
<span
  class="inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium bg-green-100 text-green-800"
>
  Active
</span>
```

---

## Arbitrary Values

```html
<!-- When you need a one-off value not in the scale -->
<div class="w-[720px] max-w-[90vw]">
  <div class="mt-[72px]">
    <div class="text-[#1a1a1a]">
      <div class="bg-[url('/hero.jpg')]">
        <div class="grid-cols-[250px_1fr]"></div>
      </div>
    </div>
  </div>
</div>
```

---

## @apply (Use Sparingly)

```css
/* Only for repeated utility combinations that form a true abstraction */
.btn-primary {
  @apply inline-flex items-center px-4 py-2 bg-brand-primary text-white text-sm font-medium rounded-lg hover:bg-brand-primary/90 transition;
}
```

> Prefer Blade components / React components over `@apply`. Only `@apply` for truly global, framework-level styles.

---

## Sage 11 Integration Notes

- Tailwind 4 is configured entirely in `resources/css/app.css`
- `theme.json` is auto-generated from the Tailwind config via `wordpressThemeJson` Vite plugin
- Use `@source` directives to point at Blade views and PHP files
- No separate `tailwind.config.js` needed in Sage 11

## Next.js Integration Notes

- Tailwind 4: install `@tailwindcss/postcss` and configure in `postcss.config.js`
- Or use the Vite plugin for Next 15+ with Vite
- Scan `app/**/*.{js,ts,jsx,tsx}` and `components/**/*.{js,ts,jsx,tsx}`
