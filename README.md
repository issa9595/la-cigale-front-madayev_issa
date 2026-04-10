# La Cigale — Homepage

Site one-page pour La Cigale, brasserie Art Nouveau classée Monument Historique à Nantes (1895).

## Stack

- Next.js 16 (App Router) · TypeScript · Tailwind CSS v4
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
