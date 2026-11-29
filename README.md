# Dhawily: custom neon signs (first version)

First version of the website for **Dhawily**, the custom neon sign business I co-founded in Tunisia. Customers design their own sign and see the price instantly.

The live site ([dhawily-site.vercel.app](https://dhawily-site.vercel.app/?lang=en)) now runs on a newer, private codebase. This repo is the original prototype.

## Features

- **Sign designer with live preview:** type a text, pick the font and the neon color, and see the sign light up as you type.
- **Instant pricing engine:** the price is computed from the real manufacturing cost: neon length, plexiglass area, number of CNC cuts and the right power supply, with a minimum price.
- **CNC cut counting from letter shapes:** each closed path in a letter is a separate cut on the plexiglass (O has 2, B has 3), so the engine counts cuts from glyph topology instead of guessing.
- **Quote and contact API:** Next.js API routes (`/api/quote`, `/api/contact`) for price quotes and customer requests.
- **Product catalog** of ready-made designs, and a WhatsApp button for ordering.

## Tech

Next.js (App Router) · TypeScript · Tailwind CSS · lucide-react · deployed on Vercel

## Project structure

```
src/
  app/            pages (home, products, customize, about, contact) and API routes
  components/
    builder/      NeonPreview, ColorPicker, FontSelector, PriceBreakdown
    layout/       Navbar, Footer
  lib/
    pricing.ts       pricing engine (prices in TND)
    pathAnalysis.ts  CNC cut counting per character
  data/products.ts   product catalog
```

## Run locally

```bash
npm install
npm run dev
```

Then open http://localhost:3000.
