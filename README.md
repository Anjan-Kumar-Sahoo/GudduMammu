# GudduMammu — Sambit & Suprabha | Royal Odia Signature Wedding Invitation

A bespoke, interactive, royal Odia Hindu digital wedding invitation crafted for **Sambit (Gudu) & Suprabha (Papa)** — **Sunday, 31 January 2027**.

Made by **Digital Invites Maker — [Invitoq.com](https://invitoq.com)**.

## Highlights

- **Reverent Odia Hindu Cultural Identity**
  - **Shree Ganesh ji** (`ଓଁ ଶ୍ରୀ ଗଣେଶାୟ ନମଃ`) entry blessing on the royal invitation card.
  - **Mahaprabhu Shree Jagannath** (`ଜୟ ଜଗନ୍ନାଥ`) presence and blessing sanctuary with Neela Chakra-inspired emblem.
  - Sacred Vedic invocation (`ଓଁ ଶ୍ରୀ ଶ୍ରୀ ପ୍ରଜାପତୟେ ନମଃ` & Vishnu Mangala Mantra) in Odia and English.
- **Tactile Royal 3D & Atmospheric Design**
  - 3D parting royal palace doors (`perspective` + `rotateY`) upon opening the invitation.
  - Subtle CSS 3D perspective tilt cards with soft golden specular sheen.
  - Serene layered silk gradients, fine-line Kalinga arch framing, breathing Jhoti mandala watermark, traditional mango leaf & marigold toran, glowing diya ambient lights, and drifting Canvas2D gold dust & floral petals.
- **Five Independently Addressable Chapters** (all 6 authentic ceremonies)
  1. `/` — **Welcome & Family Introduction** (Opening doors, Shree Jagannath blessings, couple illustration, family panels, live IST countdown)
  2. `/haldi` — **Haldi Ceremony** (`ହଳଦୀ` · Sat, 30 Jan 2027 · 6:00 PM IST, interactive marigold petal blessing)
  3. `/traditions` — **Auspicious Beginnings** (`ମଙ୍ଗଳକୃତ୍ୟ` 6:30 AM · `ବରାନୁଗମନ` 7:30 AM · `ବାଟବରଣ` 1:30 PM · Sun, 31 Jan 2027)
  4. `/wedding` — **Wedding & Panigrahana** (`ବିବାହ ଓ ପାଣିଗ୍ରହଣ` · Sun, 31 Jan 2027 · 4:30 PM IST · Sarojini Kalyan Mandap, Brahmapur)
  5. `/reception` — **Reception & Thank You** (`ପ୍ରୀତିଭୋଜନ` · Wed, 3 Feb 2027 · 12:30 PM onwards · Annapurna Kalyan Mandap, Jagannath Prasad)
- **Guest Utilities**
  - Persistent single-instance audio player (`public/audio/avi-manshi.mp3`) with smooth fades, volume/mute controls, and optional chime SFX (never autoplays before guest interaction).
  - Individual `.ics` **Add to Calendar** downloads in `Asia/Kolkata` timezone.
  - **Get Directions** (address-based Google Maps links), **WhatsApp Share**, **Native Web Share**, and **Copy Link**.
  - Interactive digital blessings panel and accessible reduced-motion / visual-effects quality modes.

## Tech Stack

- **React 18** + **TypeScript** + **Vite 6**
- **Tailwind CSS**
- **Framer Motion**
- **React Router DOM v7**
- **Lucide React**
- Google Fonts: `Cormorant Garamond`, `Great Vibes`, `Lora`, `Noto Serif Oriya`, `Noto Sans Oriya`

## Local Development

```bash
npm install
npm run dev
```

## Build & Typecheck

```bash
npm run lint
npm run build
npm run preview
```

## Vercel Deployment

This repository includes [vercel.json](vercel.json) configured for:

- **SPA route rewrites** so direct visits and refreshes on `/haldi`, `/traditions`, `/wedding`, and `/reception` resolve cleanly to `index.html`.
- **Cache headers** for static audio (`/audio/*`) and social preview assets (`/social/*`).

To deploy on Vercel:

1. Push this repository to GitHub (`main` branch).
2. Import the repository in Vercel.
3. Framework preset: **Vite** · Build command: `npm run build` · Output directory: `dist`.

## Pre-Publication Checklist

- [ ] Confirm the exact destination of the unverified customer-supplied Google Maps link preserved in `src/config/wedding.ts`.
- [ ] Confirm venues for Haldi and morning/afternoon rituals if separate from the main wedding venue.
- [ ] Cross-check English transliterations of personal and family names against the original Odia wedding card.
- [ ] Verify public display approval for family contact numbers (`approvedForPublicDisplay` is `false` by default).
- [ ] Remove `<meta name="robots" content="noindex, nofollow" />` in `index.html` only when ready for public indexing.

---

Crafted by **Digital Invites Maker — [Invitoq.com](https://invitoq.com)**
