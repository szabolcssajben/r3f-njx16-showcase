---
name: component-based-development
description: Guidelines for building reusable, composable UI components across the stack — covering general principles, naming conventions, prop design, and patterns applicable to Blade (Sage), React/Next.js, and Rails/ERB contexts. Use when designing or building component architectures.
metadata:
  type: methodology
---

# Component-Based Development

Guidelines for building reusable, maintainable UI components across our stack (Sage/Blade, Next.js/React, Rails).

## Core Principles

1. **Single responsibility** — a component does one thing well
2. **Composable** — components nest and combine predictably
3. **Self-contained** — styles, markup, and logic travel together
4. **Prop-driven** — behaviour and content come from outside
5. **Accessible by default** — semantic HTML and ARIA from the start

---

## Component Categories

| Category            | Purpose               | Examples                         |
| ------------------- | --------------------- | -------------------------------- |
| **Atoms**           | Smallest UI units     | Button, Icon, Badge, Label       |
| **Molecules**       | Groups of atoms       | Card, FormField, AlertBanner     |
| **Organisms**       | Complex sections      | Header, ProductGrid, ContactForm |
| **Layouts**         | Page structure        | PageLayout, SidebarLayout        |
| **Pages/Templates** | Full page composition | HomePage, ArticlePage            |

---

## Blade Components (Sage / WordPress)

### Creating a Component

```
resources/views/components/
├── button.blade.php
├── card.blade.php
└── alert.blade.php
```

### Anatomy of a Blade Component

```blade
{{-- resources/views/components/card.blade.php --}}
@props([
  'title'    => null,
  'href'     => null,
  'image'    => null,
  'variant'  => 'default',   // 'default' | 'featured'
])

@php($classes = Arr::toCssClasses([
  'card',
  "card--{$variant}",
]))

<article {{ $attributes->merge(['class' => $classes]) }}>
  @if ($image)
    <figure class="card__image">
      <img src="{{ $image['url'] }}" alt="{{ $image['alt'] }}">
    </figure>
  @endif

  <div class="card__body">
    @if ($title)
      <h3 class="card__title">
        @if ($href)
          <a href="{{ $href }}">{{ $title }}</a>
        @else
          {{ $title }}
        @endif
      </h3>
    @endif

    {{ $slot }}
  </div>
</article>
```

### Usage

```blade
<x-card title="Hello World" href="/post/1" variant="featured">
  <p>Some body content passed via the default slot.</p>
</x-card>
```

### Named Slots

```blade
{{-- Component definition --}}
<div class="modal">
  <header class="modal__header">{{ $header }}</header>
  <div class="modal__body">{{ $slot }}</div>
  <footer class="modal__footer">{{ $footer }}</footer>
</div>
```

```blade
{{-- Usage --}}
<x-modal>
  <x-slot:header>Modal Title</x-slot:header>
  Body content here.
  <x-slot:footer>
    <x-button>Close</x-button>
  </x-slot:footer>
</x-modal>
```

---

## React Components (Next.js)

### File Conventions

```
components/
├── ui/
│   ├── Button.tsx
│   ├── Card.tsx
│   └── index.ts         # Barrel export
├── layout/
│   ├── Header.tsx
│   └── Footer.tsx
└── features/
    └── ProductCard.tsx
```

### Component Anatomy

```tsx
// components/ui/Card.tsx
import { ReactNode } from "react";
import { cn } from "@/lib/utils";

interface CardProps {
  title: string;
  href?: string;
  image?: { src: string; alt: string };
  variant?: "default" | "featured";
  children?: ReactNode;
  className?: string;
}

export function Card({
  title,
  href,
  image,
  variant = "default",
  children,
  className,
}: CardProps) {
  return (
    <article className={cn("card", `card--${variant}`, className)}>
      {image && (
        <figure className="card__image">
          <img src={image.src} alt={image.alt} />
        </figure>
      )}
      <div className="card__body">
        <h3 className="card__title">
          {href ? <a href={href}>{title}</a> : title}
        </h3>
        {children}
      </div>
    </article>
  );
}
```

### Composition Patterns

```tsx
// Prefer composition over prop explosion
function ProductCard({ product }: { product: Product }) {
  return (
    <Card title={product.name} href={`/products/${product.slug}`}>
      <Price amount={product.price} />
      <AddToCartButton id={product.id} />
    </Card>
  );
}
```

---

## Naming Conventions

### Files

| Context      | Convention             | Example                  |
| ------------ | ---------------------- | ------------------------ |
| Blade        | `kebab-case.blade.php` | `product-card.blade.php` |
| React/TSX    | `PascalCase.tsx`       | `ProductCard.tsx`        |
| SCSS modules | `_kebab-case.scss`     | `_product-card.scss`     |

### CSS Classes (BEM with Tailwind)

Use BEM for custom components, Tailwind utilities for layout and decoration:

```html
<!-- BEM block/element/modifier + Tailwind utilities -->
<article class="card card--featured flex flex-col gap-4 p-6 rounded-lg shadow">
  <div class="card__body prose">...</div>
  <footer class="card__footer flex justify-end gap-2">...</footer>
</article>
```

---

## Props Design Guidelines

- **Use sensible defaults** — components should work with minimal props
- **Booleans default to false** — `isLoading={false}`, not `isLoading={true}`
- **Variant strings over boolean flags** — prefer `variant="danger"` over `isDanger={true}`
- **Pass objects for related data** — `image={{ src, alt }}` not `imageSrc` + `imageAlt`
- **Spread `$attributes`/`className`** — always allow callers to add classes/attrs

---

## Component Checklist

- [ ] Works with no props (sensible defaults)
- [ ] Accepts and forwards extra classes/attributes
- [ ] Uses semantic HTML elements
- [ ] Text output is escaped / sanitised
- [ ] Keyboard accessible (focusable elements have correct tabindex, roles)
- [ ] Does not reach outside its own scope (no global state mutation)
- [ ] Has at least one usage example
