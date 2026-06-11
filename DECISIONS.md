# Architectural Decisions

## Global State Management: React Context vs. Redux Toolkit
I decided to use the **React Context API with `useReducer`** for global state management (specifically for the shopping cart and drawer state) instead of robust libraries like Redux Toolkit or Zustand. 

**Why I chose this:**
For a mini e-commerce application with a single global state requirement (the cart), Redux Toolkit introduces unnecessary boilerplate and bundle size overhead. Context API combined with `useReducer` provides predictable state transitions and is built directly into React, maintaining a minimal footprint. By encapsulating it within a `CartProvider`, the rest of the application remains decoupled from the specific implementation. 

**The alternative:**
If the application needed complex, high-frequency state updates, asynchronous side-effects directly within state actions (thunks), or extensive devtools debugging, Redux Toolkit would have been the better choice. Context can suffer from performance issues if the provider wraps too many components that don't need the state, but in our case, the scope is small enough that this isn't a bottleneck.

## What I would do differently with more time
1. **Virtualization for the Cart Drawer:** If the user adds hundreds of items to the cart, the drawer rendering could become sluggish. With more time, I would implement list virtualization (e.g., using `react-window`) to only render items currently visible in the drawer viewport.
2. **Server-Side Rendering (SSR):** Currently, it's a Client-Side Rendered (CSR) app via Vite. For a real e-commerce site, SEO is critical. I would port this architecture to a framework like **Next.js** to pre-render product pages and improve initial load times and search engine visibility.
3. **Advanced CSS Architecture:** While SCSS modules prevent namespace collisions effectively, I'd introduce a more robust design token system using CSS custom properties deeply integrated with a utility library, or transition to a highly customizable zero-runtime CSS-in-JS solution (like Vanilla Extract) for better strict-typing of styles in a large team setting.
