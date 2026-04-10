# Design Spec — La Cigale Homepage

**Date :** 2026-04-10  
**Projet :** La Cigale — Brasserie Art Nouveau, Nantes (1895)  
**Stack :** Next.js 14 · TypeScript · Tailwind CSS · App Router  
**Source de vérité design :** maquette Stitch (`stitch_la_cigale_brasserie_homepage/`)

---

## 1. Contexte

Site one-page pour La Cigale, brasserie classée Monument Historique, Place Graslin, Nantes. La homepage combine vitrine institutionnelle, carte signature, formulaire de réservation et widget de chat IA conversationnel.

Le workflow IA tourne sur n8n (`Inprogress-Agency`) — workflow ID `7v45ccWHRTYcRaIZ`, actuellement déclenché uniquement par Telegram. Une modification du workflow est requise pour exposer un webhook HTTP.

---

## 2. Design System

### Palette (Art Nouveau — "Gold Dark / Fine Porcelain")

| Token | Valeur | Usage |
|---|---|---|
| `background` | `#FAF7F2` | Fond global |
| `surface` | `#FDF6E3` | Conteneurs principaux |
| `surface_container_low` | `#F6F3EE` | Sections alternées |
| `surface_container_highest` | `#E5E2DD` | Formulaires, footer |
| `primary` | `#6F5100` | Texte doré, liens actifs |
| `primary_container` | `#8B6914` | Boutons primaires |
| `secondary_fixed` | `#EEE2C1` | Texte sur fond sombre |
| `background_dark` | `#1A0F08` | Section carte, overlays |
| `outline_variant` | `#D1C5B2` | Ghost borders (20% opacity) |

**Règles absolues :**
- Zéro bordure 1px solide — transitions uniquement par changement de fond
- Zéro noir pur — tous les neutres tirent vers le brun chaud
- Glassmorphism pour nav sticky : `#FDF6E3` à 85% opacity + `backdrop-blur: 12px`

### Typographie

| Rôle | Font | Tailwind |
|---|---|---|
| Display / Titres | Noto Serif | `font-serif` |
| Body / Labels | Inter | `font-sans` |

- `display-lg` : hero title (clamp ~60–96px)  
- `headline-lg` : titres de section (~36–48px)  
- Body : `line-height: 1.6+`  
- Micro-labels : Inter Bold, uppercase, letter-spacing

### Composants clés

**Bouton primaire** — bg `#8B6914`, text blanc, `border-radius: 8px`, padding `16px 32px`, hover → `#6F5100` + légère élévation  
**Bouton ghost** — pas de fond, ghost border 20% opacity, text `#6F5100`  
**Input** — underline only (`outline_variant` 40% opacity), label floating au focus  
**Cards** — pas de séparateurs, espace vertical ≥80px entre items

---

## 3. Modification n8n (workflow `7v45ccWHRTYcRaIZ`)

### Objectif
Ajouter un canal HTTP au workflow Telegram existant sans le casser.

### Nœuds à ajouter / modifier

| Nœud | Action |
|---|---|
| `Webhook` (nouveau) | `POST /la-cigale-chat` — payload entrant : `{ message: string, sessionId: string }` |
| `Edit Fields` (existant) | Expression source : `$json.message ?? $json.content?.parts?.[0]?.text ?? $json.message?.text ?? ''` |
| `Postgres Chat Memory` (existant) | sessionKey : `$('Webhook').item?.json?.sessionId ?? $('Telegram Trigger').item.json.message.from.id` |
| `Route by Source` (nouveau Switch) | Après `Parse Reservation` — branch Telegram vs Webhook |
| `Respond to Webhook` (nouveau) | Branch Webhook — retourne `{ output, has_reservation, reservation }` |

### Payload

**Entrant (website → n8n) :**
```json
{ "message": "Bonjour, je voudrais réserver une table", "sessionId": "uuid-v4" }
```

**Sortant (n8n → website) :**
```json
{ "output": "Bonjour ! Je serais ravi de vous aider...", "has_reservation": false, "reservation": null }
```

Quand `has_reservation: true`, le champ `reservation` contient l'objet Airtable déjà sauvegardé — le front affiche un message de confirmation stylisé.

### Comportement Telegram inchangé
La branche Telegram continue : réponse Telegram + log Discord + Airtable.

---

## 4. Architecture Next.js

### Structure de fichiers

```
/
├── app/
│   ├── layout.tsx          # Meta, fonts Google (Noto Serif + Inter), globals
│   └── page.tsx            # Assemblage séquentiel des 6 sections
├── components/
│   ├── NavBar.tsx           # Fixed, glassmorphism, ancres smooth-scroll
│   ├── HeroSection.tsx      # Full screen, overlay, 2 CTA
│   ├── HeritageSection.tsx  # 2 colonnes, texte + grille images overlappées
│   ├── MenuSection.tsx      # Fond sombre, 4 plats signature
│   ├── ReservationSection.tsx # Formulaire + appel webhook
│   ├── ChatSection.tsx      # Widget chat IA conversationnel
│   └── Footer.tsx           # 3 colonnes
├── lib/
│   └── chat.ts             # sendMessage(message, sessionId) → Response
├── public/
│   └── images/             # Assets statiques (images de la maquette)
├── .env.local              # NEXT_PUBLIC_AGENT_URL=https://n8n.../webhook/la-cigale-chat
└── .env.example            # NEXT_PUBLIC_AGENT_URL=
```

### lib/chat.ts

```ts
export async function sendMessage(message: string, sessionId: string) {
  const url = process.env.NEXT_PUBLIC_AGENT_URL
  if (!url) throw new Error('NEXT_PUBLIC_AGENT_URL non défini')
  const res = await fetch(url, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ message, sessionId }),
  })
  if (!res.ok) throw new Error(`Erreur webhook: ${res.status}`)
  return res.json() as Promise<{ output: string; has_reservation: boolean; reservation: unknown }>
}
```

---

## 5. Sections — Spécification détaillée

### Section 1 — NavBar (overlay fixe)

- Fond glassmorphism (`#FDF6E3` 85% + blur 12px) collé au haut
- Logo "La Cigale" (Noto Serif, gauche) + liens navigation (Inter, milieu) : Le Restaurant · La Carte · Histoire · Galerie · Contact
- CTA "Réserver" (bouton primaire, droite) — ancre `#reservation`
- Mobile : hamburger → menu plein écran
- Ancres smooth-scroll vers les sections

### Section 2 — Hero

- Image plein écran (`object-cover`, overlay gradient `rgba(26,15,8,0.45)`)
- Overline : "NANTES · DEPUIS 1895 · MONUMENT HISTORIQUE" (Inter uppercase, `#EEE2C1`, letter-spacing++)
- Titre : "LA CIGALE" (Noto Serif, display-lg, blanc)
- Sous-titre : sous-titre de la maquette
- CTA primaire : "Réserver ma table" (ancre `#reservation`)
- Info bar fixée en bas de la section : adresse · horaires · téléphone

### Section 3 — Héritage (id="histoire")

- Fond `#FAF7F2`
- Overline : "L'HÉRITAGE" (Inter Bold, uppercase, `#8B6914`)
- Titre H2 : "Une immersion dans la Belle Époque" (Noto Serif, headline-lg)
- Paragraphes body (Inter, `line-height: 1.7`)
- Lien discret "En savoir plus sur notre histoire"
- Grille images droite : 3 images overlappées (décalage vertical/horizontal intentionnel)
- Citation italique séparée : *« Peut-être la plus belle brasserie du monde »*

### Section 4 — La Carte (id="carte")

- Fond `#1A0F08` (dark)
- Overline : "GASTRONOMIE" (`#8B6914`)
- Titre : "La Carte Signature" (Noto Serif, `#EEE2C1`)
- Grille 4 colonnes (2 sur mobile) : chaque carte = image + nom + description courte + prix
- CTA ghost : "Voir la carte complète"

### Section 5 — Réservation (id="reservation")

- Fond `#FAF7F2`
- Titre : "Réserver votre table" (Noto Serif)
- Sous-titre
- Formulaire : Date · Heure (select) · Couverts (select) → bouton "Trouver"
  - Second bloc formulaire (si besoin) : Nom, Prénom, Infos complémentaires
- À la soumission : `sendMessage("Je voudrais réserver pour [nom] [prénom], le [date] à [heure], pour [n] personnes. Notes : [infos]", sessionId)`
- Affiche `response.output` comme confirmation
- Gestion d'erreur : message d'erreur inline si le webhook ne répond pas
- 3 badges UX sous le formulaire : Horaires d'étoiles · Cuisine maison · Service d'élite

### Section 6 — Serveur IA (id="concierge")

- Fond `#FAF7F2`
- Avatar circulaire (icône concierge)
- Bulle d'intro : *"Bonjour, je suis votre concierge numérique..."*
- 3 boutons de suggestions prédéfinis (exactement comme dans la maquette)
- Zone messages scrollable (hauteur fixe ~400px)
- Champ texte + bouton envoyer (icône flèche)
- `sessionId` = `crypto.randomUUID()` généré au montage (`useRef` pour stabilité)
- État : `messages: Array<{ role: 'user'|'assistant', content: string }>`, `isLoading: boolean`
- Si `has_reservation: true` dans la réponse → message de confirmation stylisé avec badge

### Section 7 — Footer

- Fond `#1A0F08`
- 3 colonnes :
  - **Brand** : Logo, tagline, icônes réseaux sociaux
  - **Infos pratiques** : Adresse · Horaires · Téléphone · Google Maps link
  - **Liens rapides** : Mentions légales · Confidentialité · Cookies
- Séparateur tonal (pas de bordure)
- Copyright bas de page

---

## 6. Variables d'environnement

### .env.local (non commité)
```
NEXT_PUBLIC_AGENT_URL=https://n8n-9prn.onrender.com/webhook/la-cigale-chat
```

### .env.example (commité)
```
NEXT_PUBLIC_AGENT_URL=
```

---

## 7. GitHub

- Repo : `la-cigale-front-madayev_issa` (public ou privé selon préférence)
- `.gitignore` : exclut `.env.local` et `.env`
- `README.md` : instructions clone → install → config env → dev

---

## 8. Contraintes & qualité

- Mobile-first responsive (breakpoints Tailwind: `sm`, `md`, `lg`)
- Aucune valeur sensible dans le code versionné
- Toutes les couleurs en variables Tailwind config (`tailwind.config.ts`)
- Fonts chargées via `next/font/google`
- Images via `next/image` (optimisation automatique)
- Smooth-scroll natif CSS (`scroll-behavior: smooth`)
- `npm run build` doit passer sans erreur avant push
