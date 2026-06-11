# MiniStore

A responsive, feature-rich mini e-commerce web app built with React, Vite, and SCSS Modules.

## Setup Instructions

### Prerequisites
- Node.js (v18+)

### Installation
1. Clone this repository.
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the development server:
   ```bash
   npm run dev
   ```
4. Build for production:
   ```bash
   npm run build
   ```
5. Run unit tests:
   ```bash
   npm run test
   ```

## Tech Stack
- **React 18+** with Hooks
- **TypeScript** for type safety
- **Vite** for fast development and building
- **SCSS Modules** for scoped, maintainable styling without a UI library like Tailwind
- **Context API** & **localStorage** for state management
- **React Router** for routing
- **Vitest & React Testing Library** for unit tests

## Known Trade-offs
- **Mock Data**: Since the Fake Store API does not provide variants (sizes, colors), I built a deterministic generator (`src/utils/mockData.ts`) that guarantees consistency of product variants across page reloads based on the product ID. Real-world apps would fetch this directly from the backend.
- **Image optimization**: The raw Fake Store API images are used directly. In a production app, we would use a CDN to serve resized and optimized WebP images.

## Live Demo
Currently not hosted, but you can easily deploy to Vercel/Netlify by pointing to the repository and using `npm run build` as the build command with `dist` as the publish directory.
