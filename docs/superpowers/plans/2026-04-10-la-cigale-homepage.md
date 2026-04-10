# La Cigale Homepage — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a pixel-perfect Next.js 14 one-page homepage for La Cigale brasserie avec 6 sections, wired to an n8n AI agent for reservation and chat features.

**Architecture:** The n8n workflow (ID: `7v45ccWHRTYcRaIZ`) is modified to accept HTTP webhook requests alongside its existing Telegram trigger, both flowing into the same AI Agent. The Next.js frontend calls `NEXT_PUBLIC_AGENT_URL` for both the reservation form and the chat widget, sharing a `sessionId` generated in `page.tsx`.

**Tech Stack:** Next.js 14 (App Router), TypeScript, Tailwind CSS, Google Fonts (Noto Serif + Inter), n8n MCP for workflow modification.

---

## Task 1: Modify n8n workflow to add HTTP webhook trigger

**Files:**
- n8n workflow `7v45ccWHRTYcRaIZ` (modified via MCP `mcp__cdde82be-772c-4089-825c-920ef2ce9e8b__update_workflow`)

- [ ] **Step 1: Fetch current workflow state**

Use the n8n MCP tool:
```
mcp__cdde82be-772c-4089-825c-920ef2ce9e8b__get_workflow_details(workflowId: "7v45ccWHRTYcRaIZ")
```
Confirm current nodes: Telegram Trigger, Switch, Edit Fields, AI Agent, Parse Reservation, Send a text message, Send a message, Check Reservation, Create a record.

- [ ] **Step 2: Call update_workflow with the following changes**

**New node — Webhook** (add to `nodes` array):
```json
{
  "id": "webhook-node-01",
  "name": "Webhook",
  "type": "n8n-nodes-base.webhook",
  "typeVersion": 2,
  "position": [-80, 260],
  "parameters": {
    "httpMethod": "POST",
    "path": "la-cigale-chat",
    "responseMode": "responseNode",
    "options": {}
  }
}
```

**New node — Is Webhook Source?** (Switch, add to `nodes` array):
```json
{
  "id": "source-switch-01",
  "name": "Is Webhook Source?",
  "type": "n8n-nodes-base.switch",
  "typeVersion": 3.3,
  "position": [1400, 448],
  "parameters": {
    "rules": {
      "values": [
        {
          "conditions": {
            "conditions": [{
              "leftValue": "={{ $('Edit Fields').first().json.source }}",
              "rightValue": "webhook",
              "operator": { "type": "string", "operation": "equals" }
            }],
            "combinator": "and"
          }
        }
      ]
    },
    "options": {}
  }
}
```

**New node — Respond to Webhook** (add to `nodes` array):
```json
{
  "id": "respond-webhook-01",
  "name": "Respond to Webhook",
  "type": "n8n-nodes-base.respondToWebhook",
  "typeVersion": 1.1,
  "position": [1600, 304],
  "parameters": {
    "options": {
      "responseBody": "={{ JSON.stringify({ output: $json.output, has_reservation: $json.has_reservation, reservation: $json.reservation }) }}",
      "responseHeaders": {
        "entries": [
          { "name": "Content-Type", "value": "application/json" },
          { "name": "Access-Control-Allow-Origin", "value": "*" }
        ]
      }
    }
  }
}
```

**Modified node — Edit Fields** — update `parameters.assignments.assignments` to:
```json
[
  {
    "id": "faf6fc6b-06c2-465f-8964-2cefc44a3029",
    "name": "user_message",
    "value": "={{ typeof $json.message === 'string' ? $json.message : ($json.content?.parts?.[0]?.text ?? $json.message?.text ?? '') }}",
    "type": "string"
  },
  {
    "id": "sessionid-field",
    "name": "sessionId",
    "value": "={{ $json.sessionId ?? $json.message?.from?.id?.toString() ?? 'anon' }}",
    "type": "string"
  },
  {
    "id": "source-field",
    "name": "source",
    "value": "={{ $json.sessionId != null ? 'webhook' : 'telegram' }}",
    "type": "string"
  }
]
```

**Modified node — Postgres Chat Memory** — update `parameters.sessionKey` to:
```
={{ $('Edit Fields').first().json.sessionId }}
```

**Updated connections** — add to the `connections` object:
```json
{
  "Webhook": {
    "main": [[{ "node": "Edit Fields", "type": "main", "index": 0 }]]
  },
  "Is Webhook Source?": {
    "main": [
      [{ "node": "Respond to Webhook", "type": "main", "index": 0 }],
      [
        { "node": "Send a text message", "type": "main", "index": 0 },
        { "node": "Send a message", "type": "main", "index": 0 }
      ]
    ]
  }
}
```

Also update `Parse Reservation` connections: remove `Send a text message` and `Send a message`, add `Is Webhook Source?`. Keep `Check Reservation` connected from `Parse Reservation` (runs for both sources).

- [ ] **Step 3: Verify the webhook URL**

Test with:
```bash
curl -X POST https://n8n-9prn.onrender.com/webhook/la-cigale-chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Quels sont vos horaires ?", "sessionId": "test-session-123"}'
```
Expected response:
```json
{ "output": "...", "has_reservation": false, "reservation": null }
```

---

## Task 2: Initialize Next.js project

**Files:**
- Create: `package.json`, `next.config.ts`, `tsconfig.json`, `tailwind.config.ts`, `postcss.config.mjs`, `app/globals.css`, `app/layout.tsx`, `app/page.tsx` (scaffold)

- [ ] **Step 1: Create Next.js app**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
npx create-next-app@latest . --typescript --tailwind --app --no-src-dir --no-eslint --import-alias "@/*" --yes
```
Expected output: `Success! Created la-cigale-front-Madayev_Issa`

- [ ] **Step 2: Verify structure**

```bash
ls /Users/madayev/Dev/la-cigale-front-Madayev_Issa
```
Expected: `app/  components/  public/  .gitignore  next.config.ts  package.json  tailwind.config.ts  tsconfig.json`

- [ ] **Step 3: Verify build compiles**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npm run build
```
Expected: Build succeeds with default Next.js scaffold.

- [ ] **Step 4: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git init
git add package.json next.config.ts tsconfig.json tailwind.config.ts postcss.config.mjs app/ public/ .gitignore
git commit -m "feat: initialize Next.js 14 project with TypeScript and Tailwind"
```

---

## Task 3: Configure Tailwind, fonts and global styles

**Files:**
- Modify: `tailwind.config.ts`
- Modify: `app/globals.css`
- Modify: `app/layout.tsx`
- Modify: `next.config.ts`

- [ ] **Step 1: Replace tailwind.config.ts**

```ts
import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './pages/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
    './app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        'secondary-fixed': '#eee2c1',
        'primary-fixed-dim': '#ecc165',
        'primary-fixed': '#ffdfa0',
        'primary': '#6f5100',
        'surface-tint': '#795900',
        'primary-container': '#8b6914',
        'outline': '#807665',
        'on-surface-variant': '#4e4637',
        'surface': '#fcf9f4',
        'surface-container-lowest': '#ffffff',
        'outline-variant': '#d1c5b2',
        'secondary-container': '#eee2c1',
        'surface-container-highest': '#e5e2dd',
        'surface-container-low': '#f6f3ee',
        'surface-container': '#f0ede9',
        'surface-container-high': '#ebe8e3',
        'on-surface': '#1c1c19',
        'on-background': '#1c1c19',
        'background': '#fcf9f4',
        'on-secondary-container': '#6c644a',
        'dark-bg': '#1A0F08',
        'secondary': '#665e44',
        'tertiary': '#695142',
        'error': '#ba1a1a',
      },
      fontFamily: {
        headline: ['var(--font-noto-serif)', 'serif'],
        body: ['var(--font-inter)', 'sans-serif'],
        label: ['var(--font-inter)', 'sans-serif'],
        sans: ['var(--font-inter)', 'sans-serif'],
        serif: ['var(--font-noto-serif)', 'serif'],
      },
      borderRadius: {
        DEFAULT: '0.125rem',
        lg: '0.25rem',
        xl: '0.5rem',
        full: '0.75rem',
      },
    },
  },
  plugins: [],
}

export default config
```

- [ ] **Step 2: Replace app/globals.css**

```css
@tailwind base;
@tailwind components;
@tailwind utilities;

html {
  scroll-behavior: smooth;
}

@layer base {
  body {
    @apply bg-background text-on-background font-body;
  }
}

.material-symbols-outlined {
  font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24;
}
```

- [ ] **Step 3: Replace app/layout.tsx**

```tsx
import type { Metadata } from 'next'
import { Noto_Serif, Inter } from 'next/font/google'
import './globals.css'

const notoSerif = Noto_Serif({
  subsets: ['latin'],
  weight: ['400', '700'],
  style: ['normal', 'italic'],
  variable: '--font-noto-serif',
  display: 'swap',
})

const inter = Inter({
  subsets: ['latin'],
  weight: ['300', '400', '600', '700'],
  variable: '--font-inter',
  display: 'swap',
})

export const metadata: Metadata = {
  title: 'La Cigale — Brasserie Art Nouveau, Nantes depuis 1895',
  description: 'Brasserie de luxe et Monument Historique depuis 1895. Place Graslin, Nantes.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={`${notoSerif.variable} ${inter.variable} scroll-smooth`}>
      <head>
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:opsz,wght,FILL,GRAD@20..48,100..700,0..1,-50..200&display=swap"
        />
      </head>
      <body>{children}</body>
    </html>
  )
}
```

- [ ] **Step 4: Replace next.config.ts**

```ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/aida-public/**',
      },
    ],
  },
}

export default nextConfig
```

- [ ] **Step 5: Verify build**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npm run build
```
Expected: Build succeeds.

- [ ] **Step 6: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add tailwind.config.ts app/globals.css app/layout.tsx next.config.ts
git commit -m "feat: configure Tailwind Art Nouveau design system, fonts and image domains"
```

---

## Task 4: Create lib/chat.ts

**Files:**
- Create: `lib/chat.ts`

- [ ] **Step 1: Create lib/chat.ts**

```bash
mkdir -p /Users/madayev/Dev/la-cigale-front-Madayev_Issa/lib
```

Write `lib/chat.ts`:
```ts
export interface ChatResponse {
  output: string
  has_reservation: boolean
  reservation: {
    nom: string
    prenom: string
    date_reservation: string
    heure_reservation: string
    nombre_personne: number
    autre_info: string
  } | null
}

export async function sendMessage(
  message: string,
  sessionId: string
): Promise<ChatResponse> {
  const url = process.env.NEXT_PUBLIC_AGENT_URL
  if (!url) {
    throw new Error('NEXT_PUBLIC_AGENT_URL is not defined')
  }

  const response = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
  })

  if (!response.ok) {
    throw new Error(`Webhook error: ${response.status} ${response.statusText}`)
  }

  return response.json()
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add lib/chat.ts
git commit -m "feat: add sendMessage utility for n8n AI agent communication"
```

---

## Task 5: Create NavBar component

**Files:**
- Create: `components/NavBar.tsx`

- [ ] **Step 1: Create components/NavBar.tsx**

```bash
mkdir -p /Users/madayev/Dev/la-cigale-front-Madayev_Issa/components
```

Write `components/NavBar.tsx`:
```tsx
'use client'

import { useState } from 'react'

const navLinks = [
  { label: 'Le Restaurant', href: '#histoire' },
  { label: 'La Carte', href: '#carte' },
  { label: 'Histoire', href: '#histoire' },
  { label: 'Galerie', href: '#' },
  { label: 'Contact', href: '#footer' },
]

export default function NavBar() {
  const [menuOpen, setMenuOpen] = useState(false)

  return (
    <header className="fixed top-0 w-full z-50 bg-[#FAF7F2]/85 backdrop-blur-xl shadow-sm">
      <nav className="flex justify-between items-center px-6 md:px-12 py-5 w-full max-w-screen-2xl mx-auto">
        <div className="font-headline text-2xl md:text-3xl font-bold text-primary uppercase tracking-[0.2em]">
          La Cigale
        </div>

        <div className="hidden md:flex items-center gap-10">
          {navLinks.map((link, i) => (
            <a
              key={link.label}
              href={link.href}
              className={`font-headline text-lg tracking-wide transition-colors duration-300 ${
                i === 0
                  ? 'text-primary font-bold border-b-2 border-primary-container pb-1'
                  : 'text-primary-container/80 hover:text-primary'
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>

        <a
          href="#reservation"
          className="hidden md:block bg-primary-container text-white px-8 py-3 rounded-lg font-headline tracking-widest uppercase text-sm hover:bg-primary transition-all active:scale-95"
        >
          Réserver
        </a>

        <button
          className="md:hidden text-primary"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label="Menu"
        >
          <span className="material-symbols-outlined text-3xl">
            {menuOpen ? 'close' : 'menu'}
          </span>
        </button>
      </nav>

      {menuOpen && (
        <div className="md:hidden bg-[#FAF7F2]/95 backdrop-blur-xl px-6 pb-6 flex flex-col gap-4">
          {navLinks.map((link) => (
            <a
              key={link.label}
              href={link.href}
              onClick={() => setMenuOpen(false)}
              className="font-headline text-lg text-primary tracking-wide py-2 border-b border-outline-variant/20"
            >
              {link.label}
            </a>
          ))}
          <a
            href="#reservation"
            onClick={() => setMenuOpen(false)}
            className="bg-primary-container text-white px-8 py-3 rounded-lg font-headline tracking-widest uppercase text-sm text-center hover:bg-primary transition-all mt-2"
          >
            Réserver
          </a>
        </div>
      )}
    </header>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/NavBar.tsx
git commit -m "feat: add NavBar with glassmorphism and mobile hamburger menu"
```

---

## Task 6: Create HeroSection component

**Files:**
- Create: `components/HeroSection.tsx`

- [ ] **Step 1: Create components/HeroSection.tsx**

```tsx
import Image from 'next/image'

export default function HeroSection() {
  return (
    <section className="relative h-screen w-full flex flex-col items-center justify-center overflow-hidden">
      <div className="absolute inset-0 z-0">
        <Image
          src="https://lh3.googleusercontent.com/aida-public/AB6AXuBNJtoCXUbAQ6ShUxM-6IzgP2rQ_A0MUcFRn6-kE-eC1IXyPsvWdADLd9EhTHXliOmf_Pfi-_LFfyefggetohHEkKYVXvnoMZO_aZNlfQNauYn9SUwnpEkBt2wF_SkzJu6A4E19cazBxmLYHb8enpT_pUUwYhiiVH7o1CCbfLdFMK8fEy8f1Bh-38cJfDQeWR-7-4WoyCLWSx7zu5OFW7pumsq_4v1AX46HdJHyRXXRKyT58QG7js-P3ugaxes-i5rFqjptk-5NfLw"
          alt="Intérieur de La Cigale — décor Art Nouveau avec dorures et céramiques polychromes"
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      <div className="relative z-10 text-center flex flex-col items-center px-6">
        <h1 className="font-headline text-7xl md:text-[10rem] font-bold tracking-[0.25em] uppercase text-secondary-fixed mb-4">
          La Cigale
        </h1>
        <p className="font-headline text-lg md:text-2xl tracking-[0.4em] uppercase mb-12 opacity-90 text-white">
          Nantes · Depuis 1895 · Monument Historique
        </p>
        <a
          href="#reservation"
          className="bg-primary-container text-white px-12 py-5 rounded-lg font-headline text-lg tracking-widest uppercase hover:bg-primary transition-all shadow-2xl"
        >
          Réserver ma table
        </a>
      </div>

      <div className="absolute bottom-0 w-full bg-[#FAF7F2]/90 backdrop-blur-md py-5 px-6 md:px-12 hidden md:flex justify-between items-center text-primary font-headline tracking-wider text-sm border-t border-outline-variant/20">
        <div className="flex items-center gap-3">
          <span className="material-symbols-outlined text-primary-container">location_on</span>
          4 Place Graslin, 44000 Nantes
        </div>
        <div className="flex items-center gap-8">
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary-container">schedule</span>
            Ouvert tous les jours · 07:30 — 00:30
          </div>
          <div className="flex items-center gap-3">
            <span className="material-symbols-outlined text-primary-container">call</span>
            +33 2 40 69 76 31
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/HeroSection.tsx
git commit -m "feat: add HeroSection with full-screen image overlay and info bar"
```

---

## Task 7: Create HeritageSection component

**Files:**
- Create: `components/HeritageSection.tsx`

- [ ] **Step 1: Create components/HeritageSection.tsx**

```tsx
import Image from 'next/image'

export default function HeritageSection() {
  return (
    <section id="histoire" className="py-32 px-6 md:px-12 max-w-screen-2xl mx-auto">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
        {/* Text column */}
        <div className="space-y-10">
          <span className="text-primary-container font-bold tracking-[0.3em] uppercase text-xs">
            L'Héritage
          </span>
          <h2 className="font-headline text-5xl md:text-6xl text-primary leading-tight">
            Une immersion dans la Belle Époque
          </h2>
          <div className="space-y-6 text-on-surface-variant text-lg leading-relaxed max-w-xl">
            <p>
              Inaugurée en 1895, La Cigale est le chef-d'œuvre de l'architecte-céramiste Émile
              Libaudière. Plus qu'une brasserie, c'est un théâtre de vie où les arts se
              rencontrent sous des plafonds de céramique polychrome.
            </p>
            <p>
              De Jacques Prévert à André Breton, en passant par Jean-Louis Trintignant ou
              Jacques Demy qui y tourna "Lola", les plus grands noms de la culture française ont
              trouvé l'inspiration dans ses salons dorés.
            </p>
          </div>
          <div className="pt-6">
            <a
              href="#"
              className="text-primary font-bold border-b-2 border-primary-container pb-2 hover:border-primary transition-all"
            >
              En savoir plus sur notre histoire
            </a>
          </div>
        </div>

        {/* Image grid column */}
        <div className="grid grid-cols-12 gap-6 relative h-[600px]">
          <div className="col-span-8 h-full overflow-hidden rounded-xl shadow-xl translate-y-8 relative">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMpqZ-ISLvAd9TSHtoJNofP96NXdZ_56VPg984HEXmzSa6fz2NUVLAzp2KAoUkoMJbOP3xTw2LoDd5U4y37n4EByv_0gCBC8vuPt4prA3GxX3bgP8d42gNAZuFRsGP3h36UVe3HbTxWdD0izRTiChaKWHpP8Pe75M5fdYI9la0tTDO3iPTXTFKgXICtJsuMbkAyoUdWF8Zi_MuZSe7UdnA3wTJDlArTD-GnbPb4NErZyqyKRbp_BuxMmodfDreMLptBv3Hdb3PviQ"
              alt="Céramiques Art Nouveau de La Cigale — motifs floraux et dorures Belle Époque"
              fill
              className="object-cover"
            />
          </div>
          <div className="col-span-4 h-2/3 overflow-hidden rounded-xl shadow-xl self-end relative">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuAMXqTIB0H5wOw_wiPDGpEjiysz83pVxEP4m96ktkcZTemg9pm3MYqzeIe8qQBYP4rkH59C1qWbkkvhwuf07QSsh69d1BghI5hcN0h0vwuqy43wH9YmGM5Xn8dRICmGFQNPjfny6wpZggVYhjRxS6Y_kCerzoLoxvv_im2pn3b1Ii1TK7s-MDzVbyifClrKZOvVGI9IbVLeApuJZaj__YxhbJ-SU1RBLg5JhtwW57hiUlVRiYnSGfp-sFjypQfRFhdGZgkW9DC4-AA"
              alt="Vitrail Art Nouveau de La Cigale — courbes organiques et tons ambrés"
              fill
              className="object-cover"
            />
          </div>
          <div className="absolute -bottom-12 right-0 w-1/2 h-1/2 overflow-hidden rounded-xl shadow-2xl border-8 border-background">
            <Image
              src="https://lh3.googleusercontent.com/aida-public/AB6AXuCa9g4lD0x2cLLIYMLB9w2Kc4LShD6aaLUocEUTYyniGRwT1VcI7OjfkwqmhnYRpxvucHVlj4DCVY-ph5LsEnWAnlH8Mq-nfT6wy6BybgExwrGXZYQF7QyrBPOxNC_HHYU8dzt0RuteZwW-FsdQ_-_zDbfBLdBVkt9CGEuyFfjzzuYPNfyo7KHKqdvOpPyStIUwu01ckjvgX1hOzLW8IyC0O1KDv68tSo5s1GEJj16OAo"
              alt="Boiseries et porte-manteau en laiton vintage — brasserie historique française"
              fill
              className="object-cover"
            />
          </div>
        </div>
      </div>

      {/* Quote */}
      <div className="pt-32 text-center">
        <blockquote className="font-headline italic text-3xl md:text-5xl text-primary-container/80 max-w-4xl mx-auto">
          « Peut-être la plus belle brasserie du monde »
        </blockquote>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/HeritageSection.tsx
git commit -m "feat: add HeritageSection with 2-column layout and overlapping image grid"
```

---

## Task 8: Create MenuSection component

**Files:**
- Create: `components/MenuSection.tsx`

- [ ] **Step 1: Create components/MenuSection.tsx**

```tsx
import Image from 'next/image'

const dishes = [
  {
    name: "Plateau de l'Écailler",
    description: 'Sélection de fruits de mer frais, huîtres de Bretagne, langoustines.',
    price: '42 €',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuD5WkGrHmYpqlZIfECQQTJJRmGUqKsAV_FYUePfLHKQfsQZN5jdd4Bqpp23lRPBUVA29_PynrmTLvziOu8zcyH6gDHzyLJYv_FEpagHwnSdFoduLgW3P2RpEb8Dajjzm8eKRVoCV16EPHfvA7sFD032zbMEgmsqdEXdcZrljtW9XJ3r05kXENTOnD97-vShOcghKd8Ary7BEnO2qOD2f3jVbb_DA0ypkiPDsENPxnsJbS_d5-R-dcWVdC4ESoSJFQS_eg0qfbNZ3vc',
    alt: "Plateau de fruits de mer — huîtres, crevettes et langoustines sur glace pilée",
  },
  {
    name: 'Tartare de bœuf',
    description: 'Préparé à la commande, frites maison au couteau.',
    price: '24 €',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAHmV4PP4Zuih-nlsnDtfmeFnP3q_1oGS2UjilqvsiGtvloTo2_sabs6qHdobIl9CEqzf-ox8201_EwZTmTztL0Yva41u4zkbGdOuTswstz_0VI7AcP1QQqdgqABqYUzr13QxNsaKBhjX92t8FH848VGiJxtmq5aRNqSL2T0B0s0icjag1MP0Y0yLnPVMYRIQbwSUNRqAmG_g0_gLobUhLczdjNiVHF9RaZ_npUdamHyAAe1hORv_1KaBhND0BZ_hGCYotDnbxbAss',
    alt: "Tartare de bœuf classique avec câpres, oignons et jaune d'œuf, servi avec des frites",
  },
  {
    name: 'Saucisse artisanale',
    description: 'Purée de pommes de terre grand-mère au beurre demi-sel.',
    price: '19 €',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBUv5uG2sEuoz83xIhpQTwNfGOGTGbC_6Y0hybQuASgLtp_rc8FAWlvRr1fcb9fGNnf4PV8cX0j9jBX7jtPZuyQ6Qtrzms6pAdxd06pANR4OP84peIZbOvYZ1QQOEovezy87CjsThbjDLlWr3P91KUBWoYnk3vSftTgFj6f3OLyvQM9Muv3HQNqwI9ScS3AIbj-Ndd3RrYd7KEBBr2dF95LgyWKdPf9gjuKMOPq-6BsFVZZ3MT4rTCZzo-AwdItcQjmMpzgfZ-LiNw',
    alt: 'Saucisse artisanale avec purée de pommes de terre et sauce aux oignons',
  },
  {
    name: 'Profiteroles',
    description: 'Choux maison, glace vanille artisanale, chocolat chaud.',
    price: '12 €',
    image: 'https://lh3.googleusercontent.com/aida-public/AB6AXuB5f-0RZJRDv5h6YoWlrv3ipoGzQ5HvjWiKLttP85PQrdKjlixeulTTqJOPnwHkktaAwm6q1xWGXLDrMIyeOCFxN04VjMvS4b1xZKs3CUuZ-MtG3rKppNeH9Tzb7aWN0fv-kgEUuDJS9QkgR-EpqtCvW8x9SNAQDdzeQEqzMPP2GxoUY0YWV2C2oyqUTYUgwDbOdiXO67ycuaPMI4mi3jo0NYQxAs5Y8ueWWpbaJm8L7hsLt0MeYp7uUfVfXfzQcpleuUzJi2sfUSM',
    alt: 'Profiteroles avec sauce chocolat noir et glace vanille',
  },
]

export default function MenuSection() {
  return (
    <section id="carte" className="bg-dark-bg py-32 px-6 md:px-12">
      <div className="max-w-screen-2xl mx-auto">
        <div className="text-center mb-24">
          <span className="text-primary-fixed-dim font-bold tracking-[0.3em] uppercase text-xs">
            Gastronomie
          </span>
          <h2 className="font-headline text-5xl text-secondary-fixed mt-4">
            La Carte Signature
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {dishes.map((dish) => (
            <div key={dish.name} className="group">
              <div className="aspect-[4/5] mb-6 overflow-hidden rounded-lg relative">
                <Image
                  src={dish.image}
                  alt={dish.alt}
                  fill
                  className="object-cover group-hover:scale-105 transition-transform duration-700"
                />
              </div>
              <h3 className="font-headline text-2xl text-secondary-fixed mb-2">{dish.name}</h3>
              <p className="text-secondary-fixed/60 text-sm mb-4">{dish.description}</p>
              <span className="text-primary-fixed font-headline text-lg">{dish.price}</span>
            </div>
          ))}
        </div>

        <div className="mt-20 text-center">
          <button className="border border-primary-fixed-dim text-primary-fixed-dim px-12 py-4 rounded-lg font-headline tracking-widest uppercase hover:bg-primary-fixed-dim hover:text-dark-bg transition-all">
            Voir la carte complète
          </button>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/MenuSection.tsx
git commit -m "feat: add MenuSection with 4 signature dishes on dark Art Nouveau background"
```

---

## Task 9: Create ReservationSection component

**Files:**
- Create: `components/ReservationSection.tsx`

- [ ] **Step 1: Create components/ReservationSection.tsx**

```tsx
'use client'

import { useState } from 'react'
import { sendMessage } from '@/lib/chat'

interface ReservationSectionProps {
  sessionId: string
}

const TIME_OPTIONS = ['07:30', '08:00', '12:00', '12:30', '13:00', '19:30', '20:00', '20:30', '21:00', '21:30', '22:00']
const COVERS_OPTIONS = ['1 personne', '2 personnes', '3 personnes', '4 personnes', '5 personnes', '6 personnes', '7 personnes', '8 personnes']

const BADGES = [
  { icon: 'schedule', label: 'Horaires Étendus', desc: "Petit-déjeuner, déjeuner et dîner jusqu'à minuit." },
  { icon: 'restaurant', label: 'Cuisine Maison', desc: 'Produits frais et recettes traditionnelles.' },
  { icon: 'star', label: "Service d'Élite", desc: "L'exigence du service brasserie historique." },
]

export default function ReservationSection({ sessionId }: ReservationSectionProps) {
  const [date, setDate] = useState('')
  const [time, setTime] = useState('12:30')
  const [covers, setCovers] = useState('2 personnes')
  const [name, setName] = useState('')
  const [firstName, setFirstName] = useState('')
  const [notes, setNotes] = useState('')
  const [step, setStep] = useState<'search' | 'details' | 'loading' | 'success' | 'error'>('search')
  const [confirmationMessage, setConfirmationMessage] = useState('')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (!date) return
    setStep('details')
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStep('loading')
    const message = `Je voudrais réserver une table pour ${firstName} ${name}, le ${date} à ${time}, pour ${covers}.${notes ? ` Notes : ${notes}` : ''}`
    try {
      const response = await sendMessage(message, sessionId)
      setConfirmationMessage(response.output)
      setStep('success')
    } catch {
      setErrorMessage("Une erreur est survenue. Veuillez réessayer ou nous appeler au +33 2 40 69 76 31.")
      setStep('error')
    }
  }

  const handleReset = () => {
    setStep('search')
    setDate('')
    setName('')
    setFirstName('')
    setNotes('')
    setConfirmationMessage('')
    setErrorMessage('')
  }

  return (
    <section id="reservation" className="bg-[#F5E9C8] py-32 px-6 md:px-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-headline text-5xl text-primary mb-4">Réserver votre table</h2>
          <p className="text-on-secondary-container/80 tracking-wide">
            Vivez un moment d'exception au cœur de Nantes
          </p>
        </div>

        <div className="bg-surface-container-lowest p-8 md:p-10 rounded-xl shadow-xl">
          {/* Step 1 — date/time/covers */}
          {(step === 'search' || step === 'details') && (
            <form onSubmit={handleSearch}>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">Date</label>
                  <input
                    type="date"
                    value={date}
                    onChange={(e) => setDate(e.target.value)}
                    required
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">Heure</label>
                  <select
                    value={time}
                    onChange={(e) => setTime(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface"
                  >
                    {TIME_OPTIONS.map((t) => <option key={t}>{t}</option>)}
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">Convives</label>
                  <select
                    value={covers}
                    onChange={(e) => setCovers(e.target.value)}
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface"
                  >
                    {COVERS_OPTIONS.map((c) => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div className="flex items-end">
                  <button
                    type="submit"
                    className="w-full bg-primary-container text-white h-12 rounded-lg font-headline uppercase text-sm tracking-widest hover:bg-primary transition-all"
                  >
                    Trouver
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* Step 2 — name + notes */}
          {step === 'details' && (
            <form onSubmit={handleSubmit} className="border-t border-outline-variant/20 pt-8 space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">Nom</label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                    placeholder="Dupont"
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface placeholder:text-outline/50"
                  />
                </div>
                <div className="space-y-2">
                  <label className="text-xs font-bold uppercase tracking-widest text-outline">Prénom</label>
                  <input
                    type="text"
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    required
                    placeholder="Marie"
                    className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface placeholder:text-outline/50"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <label className="text-xs font-bold uppercase tracking-widest text-outline">
                  Informations complémentaires
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Allergie, anniversaire, demande spéciale..."
                  className="w-full bg-transparent border-0 border-b border-outline-variant/40 focus:ring-0 focus:border-primary px-0 py-2 text-on-surface placeholder:text-outline/50"
                />
              </div>
              <button
                type="submit"
                className="w-full md:w-auto bg-primary-container text-white px-12 py-4 rounded-lg font-headline uppercase text-sm tracking-widest hover:bg-primary transition-all"
              >
                Confirmer la réservation
              </button>
            </form>
          )}

          {/* Loading */}
          {step === 'loading' && (
            <div className="py-12 text-center">
              <div className="inline-block w-8 h-8 border-4 border-primary-container border-t-transparent rounded-full animate-spin mb-4" />
              <p className="font-headline text-primary">Traitement de votre réservation...</p>
            </div>
          )}

          {/* Success */}
          {step === 'success' && (
            <div className="py-8 text-center space-y-4">
              <span className="material-symbols-outlined text-5xl text-primary-container">check_circle</span>
              <p className="font-headline text-xl text-primary">{confirmationMessage}</p>
              <button onClick={handleReset} className="text-sm text-primary-container underline">
                Faire une nouvelle réservation
              </button>
            </div>
          )}

          {/* Error */}
          {step === 'error' && (
            <div className="py-8 text-center space-y-4">
              <span className="material-symbols-outlined text-5xl text-error">error</span>
              <p className="font-headline text-lg text-on-surface">{errorMessage}</p>
              <button onClick={() => setStep('details')} className="text-sm text-primary-container underline">
                Réessayer
              </button>
            </div>
          )}

          {/* Badges */}
          {(step === 'search' || step === 'details') && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-12 pt-12 border-t border-outline-variant/20 mt-8">
              {BADGES.map(({ icon, label, desc }) => (
                <div key={label} className="flex flex-col items-center text-center gap-3">
                  <span className="material-symbols-outlined text-primary text-3xl">{icon}</span>
                  <div className="text-xs font-bold uppercase tracking-widest text-primary">{label}</div>
                  <p className="text-sm text-on-surface-variant">{desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/ReservationSection.tsx
git commit -m "feat: add ReservationSection with 2-step form and n8n webhook integration"
```

---

## Task 10: Create ChatSection component

**Files:**
- Create: `components/ChatSection.tsx`

- [ ] **Step 1: Create components/ChatSection.tsx**

```tsx
'use client'

import { useState, useRef, useEffect } from 'react'
import Image from 'next/image'
import { sendMessage } from '@/lib/chat'

interface Message {
  role: 'user' | 'assistant'
  content: string
  isReservation?: boolean
}

interface ChatSectionProps {
  sessionId: string
}

const SUGGESTIONS = [
  'Consulter les suggestions du chef',
  'Organiser un événement privé',
  "L'histoire des céramiques",
]

export default function ChatSection({ sessionId }: ChatSectionProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const messagesEndRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  const handleSend = async (text: string) => {
    if (!text.trim() || isLoading) return
    setMessages((prev) => [...prev, { role: 'user', content: text }])
    setInput('')
    setIsLoading(true)

    try {
      const response = await sendMessage(text, sessionId)
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: response.output, isReservation: response.has_reservation },
      ])
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          content: "Je suis désolé, je rencontre une difficulté technique. N'hésitez pas à nous appeler au +33 2 40 69 76 31.",
        },
      ])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend(input)
    }
  }

  return (
    <section className="bg-background py-32 px-6 md:px-12">
      <div className="max-w-4xl mx-auto flex flex-col items-center">
        {/* Art Nouveau ornament */}
        <div className="text-primary-container mb-8">
          <span
            className="material-symbols-outlined text-6xl"
            style={{ fontVariationSettings: "'opsz' 48" }}
          >
            local_florist
          </span>
        </div>

        <div className="relative w-full max-w-2xl bg-surface-container-low rounded-3xl p-8 md:p-12 shadow-inner">
          {/* Greeting */}
          <div className="flex items-start gap-6 mb-8">
            <div className="w-20 h-20 md:w-24 md:h-24 rounded-full overflow-hidden bg-primary-fixed border-4 border-white shadow-lg shrink-0 relative">
              <Image
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuAksNen5WAAOr7VV0NzBQPz3jz1zbj16_WNQHhCTNoWKwU6OLXsZ779K0JbG1u6cAPFawwwGNtSkESsMLdbhl0t1ts__qZmJ6fySIDPW5qGHbfnE39vLKaDfqbt2KGh-ozTxan0Twm0oMtEI_If3MgD_KNGdmsekMZaH4dVxBF9xi67mchvpB6DzI8sRssyGP54kkW7HUtpZFHV8nnQsN9RhWE9uET4zP-c3J-g8T2vPE9DjWgctZqZufspB_a7vQHiIBVCEjxLul4"
                alt="Concierge numérique de La Cigale"
                fill
                className="object-cover"
              />
            </div>
            <div className="bg-white p-5 rounded-2xl rounded-tl-none shadow-md border border-outline-variant/10">
              <p className="font-headline text-base md:text-lg text-primary">
                « Bonjour, je suis votre concierge numérique. Comment puis-je parfaire votre
                expérience à La Cigale aujourd'hui ? »
              </p>
            </div>
          </div>

          {/* Messages */}
          {messages.length > 0 && (
            <div className="max-h-80 overflow-y-auto mb-6 space-y-4 pr-2">
              {messages.map((msg, i) => (
                <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[80%] p-4 rounded-2xl text-sm leading-relaxed ${
                      msg.role === 'user'
                        ? 'bg-primary-container text-white rounded-tr-none'
                        : msg.isReservation
                        ? 'bg-primary-fixed/30 text-primary border border-primary-container/20 rounded-tl-none'
                        : 'bg-white text-on-surface shadow-sm border border-outline-variant/10 rounded-tl-none'
                    }`}
                  >
                    {msg.isReservation && (
                      <div className="flex items-center gap-2 mb-2 font-bold text-primary-container text-xs uppercase tracking-widest">
                        <span className="material-symbols-outlined text-sm">check_circle</span>
                        Réservation confirmée
                      </div>
                    )}
                    {msg.content}
                  </div>
                </div>
              ))}
              {isLoading && (
                <div className="flex justify-start">
                  <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-outline-variant/10">
                    <div className="flex gap-1">
                      <span className="w-2 h-2 bg-primary-container rounded-full animate-bounce [animation-delay:0ms]" />
                      <span className="w-2 h-2 bg-primary-container rounded-full animate-bounce [animation-delay:150ms]" />
                      <span className="w-2 h-2 bg-primary-container rounded-full animate-bounce [animation-delay:300ms]" />
                    </div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Suggestions (shown only before first message) */}
          {messages.length === 0 && (
            <div className="flex flex-wrap justify-center gap-3 mb-8">
              {SUGGESTIONS.map((s) => (
                <button
                  key={s}
                  onClick={() => handleSend(s)}
                  disabled={isLoading}
                  className="px-5 py-2 rounded-full bg-white border border-primary-container/20 text-primary text-sm hover:bg-primary-container hover:text-white transition-all disabled:opacity-50"
                >
                  {s}
                </button>
              ))}
            </div>
          )}

          {/* Input */}
          <div className="relative">
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              disabled={isLoading}
              placeholder="Posez une question à notre maître d'hôtel..."
              className="w-full bg-white border-none shadow-lg rounded-full py-4 px-6 pr-16 focus:ring-2 focus:ring-primary-container text-on-surface placeholder:text-outline/60 disabled:opacity-60"
            />
            <button
              onClick={() => handleSend(input)}
              disabled={isLoading || !input.trim()}
              className="absolute right-2 top-1.5 bottom-1.5 bg-primary-container text-white px-5 rounded-full hover:bg-primary transition-all disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-base">send</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```
Expected: No errors.

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/ChatSection.tsx
git commit -m "feat: add ChatSection AI chat widget with n8n webhook and reservation badge"
```

---

## Task 11: Create Footer component

**Files:**
- Create: `components/Footer.tsx`

- [ ] **Step 1: Create components/Footer.tsx**

```tsx
const quickLinks = [
  ['Mentions Légales', '#'],
  ['Presse', '#'],
  ['Carrières', '#'],
  ['Confidentialité', '#'],
  ['Accès', '#'],
]

export default function Footer() {
  return (
    <footer id="footer" className="bg-dark-bg border-t border-[#D1C5B2]/20">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-12 px-6 md:px-16 py-20 w-full max-w-screen-2xl mx-auto text-center md:text-left">
        {/* Brand */}
        <div className="space-y-6 flex flex-col items-center md:items-start">
          <div className="font-headline text-2xl font-bold text-primary-container">La Cigale</div>
          <p className="text-secondary-fixed/60 text-sm leading-relaxed max-w-xs font-body">
            Brasserie de luxe et Monument Historique depuis 1895. L'art de vivre à la nantaise.
          </p>
          <div className="flex gap-4">
            <span className="material-symbols-outlined text-secondary-fixed/60 hover:text-primary-container cursor-pointer transition-colors">
              social_leaderboard
            </span>
            <span className="material-symbols-outlined text-secondary-fixed/60 hover:text-primary-container cursor-pointer transition-colors">
              photo_camera
            </span>
          </div>
        </div>

        {/* Practical info */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold uppercase tracking-widest text-secondary-fixed">
            Informations Pratiques
          </h4>
          <div className="space-y-4 text-secondary-fixed/60 text-sm font-body">
            <p>4 Place Graslin, 44000 Nantes</p>
            <p>Service continu de 07:30 à 00:30</p>
            <p>+33 2 40 69 76 31</p>
            <a
              href="https://maps.google.com/?q=La+Cigale+Nantes"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center justify-center md:justify-start gap-2 text-primary-container hover:underline"
            >
              <span className="material-symbols-outlined text-sm">map</span>
              Voir sur Google Maps
            </a>
          </div>
        </div>

        {/* Quick links */}
        <div className="space-y-6">
          <h4 className="text-xs font-bold uppercase tracking-widest text-secondary-fixed">
            Liens Rapides
          </h4>
          <div className="grid grid-cols-2 gap-4">
            {quickLinks.map(([label, href]) => (
              <a
                key={label}
                href={href}
                className="text-secondary-fixed/60 hover:text-primary-container underline decoration-from-font transition-all text-sm font-body"
              >
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full border-t border-[#D1C5B2]/10 py-8 text-center">
        <div className="h-1 w-24 bg-primary-container mx-auto mb-6" />
        <p className="text-secondary-fixed/40 text-xs tracking-tighter font-body uppercase">
          © 1895 La Cigale Nantes. Monument Historique.
        </p>
      </div>
    </footer>
  )
}
```

- [ ] **Step 2: Verify TypeScript**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit
```

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add components/Footer.tsx
git commit -m "feat: add Footer with 3-column layout — brand, infos, quick links"
```

---

## Task 12: Assemble page.tsx

**Files:**
- Modify: `app/page.tsx`

- [ ] **Step 1: Replace app/page.tsx**

```tsx
'use client'

import { useRef } from 'react'
import NavBar from '@/components/NavBar'
import HeroSection from '@/components/HeroSection'
import HeritageSection from '@/components/HeritageSection'
import MenuSection from '@/components/MenuSection'
import ReservationSection from '@/components/ReservationSection'
import ChatSection from '@/components/ChatSection'
import Footer from '@/components/Footer'

export default function HomePage() {
  const sessionId = useRef<string>(
    typeof crypto !== 'undefined' ? crypto.randomUUID() : Math.random().toString(36)
  )

  return (
    <>
      <NavBar />
      <main>
        <HeroSection />
        <HeritageSection />
        <MenuSection />
        <ReservationSection sessionId={sessionId.current} />
        <ChatSection sessionId={sessionId.current} />
      </main>
      <Footer />
    </>
  )
}
```

- [ ] **Step 2: Verify TypeScript + full build**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npx tsc --noEmit && npm run build
```
Expected: Zero TypeScript errors. Build succeeds, route table displayed.

- [ ] **Step 3: Commit**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add app/page.tsx
git commit -m "feat: assemble homepage — shared sessionId across reservation and chat sections"
```

---

## Task 13: Environment files and GitHub repo

**Files:**
- Create: `.env.local`
- Create: `.env.example`
- Create: `README.md`
- Verify: `.gitignore`

- [ ] **Step 1: Create .env.local**

```bash
cat > /Users/madayev/Dev/la-cigale-front-Madayev_Issa/.env.local << 'EOF'
NEXT_PUBLIC_AGENT_URL=https://n8n-9prn.onrender.com/webhook/la-cigale-chat
EOF
```

- [ ] **Step 2: Create .env.example**

```bash
cat > /Users/madayev/Dev/la-cigale-front-Madayev_Issa/.env.example << 'EOF'
NEXT_PUBLIC_AGENT_URL=
EOF
```

- [ ] **Step 3: Verify .gitignore excludes .env.local**

```bash
grep ".env.local" /Users/madayev/Dev/la-cigale-front-Madayev_Issa/.gitignore
```
Expected: Line found. If not, run:
```bash
echo ".env.local" >> /Users/madayev/Dev/la-cigale-front-Madayev_Issa/.gitignore
echo ".env" >> /Users/madayev/Dev/la-cigale-front-Madayev_Issa/.gitignore
```

- [ ] **Step 4: Create README.md**

```bash
cat > /Users/madayev/Dev/la-cigale-front-Madayev_Issa/README.md << 'EOF'
# La Cigale — Homepage

Site one-page pour La Cigale, brasserie Art Nouveau classée Monument Historique à Nantes (1895).

## Stack

- Next.js 14 (App Router) · TypeScript · Tailwind CSS
- Agent IA via n8n webhook (Gemini + Supabase Vector)

## Installation

```bash
git clone https://github.com/Inprogress-Agency/la-cigale-front-madayev_issa.git
cd la-cigale-front-madayev_issa
npm install
```

## Configuration

```bash
cp .env.example .env.local
# Éditer .env.local :
# NEXT_PUBLIC_AGENT_URL=https://n8n-9prn.onrender.com/webhook/la-cigale-chat
```

## Développement

```bash
npm run dev
# http://localhost:3000
```

## Production

```bash
npm run build && npm start
```
EOF
```

- [ ] **Step 5: Create GitHub repo and push**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa
git add .env.example README.md .gitignore
git commit -m "feat: add env config, README and gitignore"
gh repo create la-cigale-front-madayev_issa --public --source=. --remote=origin --push
```
Expected: GitHub URL returned in output.

---

## Task 14: Final verification

- [ ] **Step 1: Start dev server**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npm run dev
```
Expected: `Ready on http://localhost:3000`

- [ ] **Step 2: Visual check — 6 sections**

Open `http://localhost:3000` and verify each section renders:
- NavBar glassmorphism fixed at top ✓
- Hero full screen with "LA CIGALE" title ✓
- Heritage 2-column with overlapping images ✓
- Menu dark background with 4 dish cards ✓
- Reservation form with date / heure / convives ✓
- Chat widget with suggestion pills ✓
- Footer dark with 3 columns ✓

- [ ] **Step 3: Test reservation form**

1. Pick a date → click "Trouver"
2. Fill Nom + Prénom → click "Confirmer"
3. Expected: spinner → confirmation message from the AI agent

- [ ] **Step 4: Test chat widget**

1. Click "Consulter les suggestions du chef"
2. Expected: user bubble appears → loading dots → AI response appears

- [ ] **Step 5: Mobile responsive (375px)**

Dev tools → 375px width:
- Hamburger menu visible ✓
- Hero readable ✓
- Sections stack vertically ✓
- Chat input accessible ✓

- [ ] **Step 6: Production build**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && npm run build
```
Expected: Build completes with zero errors.

- [ ] **Step 7: Push final state**

```bash
cd /Users/madayev/Dev/la-cigale-front-Madayev_Issa && git push
```

---

## Self-review

| Spec requirement | Task |
|---|---|
| n8n webhook HTTP | Task 1 |
| Next.js 14 + TypeScript + Tailwind | Task 2 |
| Palette Art Nouveau exacte | Task 3 |
| Fonts Noto Serif + Inter | Task 3 |
| lib/chat.ts + ChatResponse type | Task 4 |
| NavBar glassmorphism + mobile | Task 5 |
| Hero full screen + info bar | Task 6 |
| Heritage 2 colonnes + images | Task 7 |
| Menu dark + 4 plats | Task 8 |
| Formulaire réservation + webhook | Task 9 |
| Chat widget + suggestions + badge résa | Task 10 |
| Footer 3 colonnes | Task 11 |
| Assemblage + sessionId partagé | Task 12 |
| .env.local / .env.example / GitHub | Task 13 |
| Vérification visuelle + build | Task 14 |

**Type consistency:** `sendMessage(message: string, sessionId: string): Promise<ChatResponse>` défini en Task 4, utilisé identiquement en Tasks 9 et 10. Prop `sessionId: string` cohérente Tasks 9, 10, 12.
