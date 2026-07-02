# ZCodeProject

A [Next.js](https://nextjs.org) application built with TypeScript, Tailwind CSS, and a component-driven architecture.

## Tech stack

- **Next.js** (App Router)
- **TypeScript**
- **Tailwind CSS**
- Reusable UI components under `src/components`

## Getting started

Install dependencies and run the dev server:

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## Available scripts

```bash
npm run dev     # start the development server
npm run build   # create a production build
npm run start   # run the production build
npm run lint    # run ESLint
```

## Project structure

```
src/
  app/          # routes (App Router)
  components/    # UI, layout, shared, and provider components
  lib/          # store, selectors, types, and helpers
```
