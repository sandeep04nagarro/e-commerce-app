# Demo Q&A: Technical & Product Insights

This document prepares you for potential questions from your audience during the technical demo.

---

## 1. Architecture & Framework

**Q: Why did you choose Next.js App Router over the Pages Router?**
**A:** The App Router allows for a more granular "Hybrid Rendering" approach. We use Server Components by default to fetch data (improving SEO and reducing client-side JS) and only use Client Components for interactive elements like the cart or forms. This results in better performance and a more modern developer experience.

**Q: How do you handle the difference between Server and Client components?**
**A:** We follow the "leaf component" pattern. Pages are mostly Server Components that fetch data. Interactivity is moved into small Client Components (marked with `'use client'`) that are imported into the server pages. This keeps the interactive boundary small.

---

## 2. State Management & Persistence

**Q: Why use Zustand instead of Redux or React Context?**
**A:** Zustand is much more lightweight than Redux and doesn't require complex boilerplate like Actions or Reducers. Compared to Context, it prevents unnecessary re-renders of the entire tree because components only "subscribe" to the specific slices of state they need.

**Q: How does the application remember the cart items after a page refresh?**
**A:** We use Zustand's `persist` middleware, which automatically syncs the store state with the browser's `localStorage`. When the app reloads, it rehydrates the state from storage.

**Q: I saw a "Hydration Error" mentioned in the docs. How did you solve it?**
**A:** Since `localStorage` is only available on the client, the server renders a "default" state (e.g., 0 items in cart). If the client immediately renders 5 items, React complains. We solve this using a "mounting pattern" with `useEffect` to ensure the personalized state is only rendered after the client-side hydration is complete.

---

## 3. API & Data Handling

**Q: The FakeStoreAPI is notoriously unstable. How does your app handle downtime?**
**A:** We implemented a `fetchWithRetry` utility. If a request fails due to a network timeout or a 5xx server error, the app automatically retries up to 3 times with a 1-second delay. Additionally, we use Next.js `error.tsx` boundaries to prevent a single API failure from crashing the entire page.

**Q: Why is image optimization disabled (`unoptimized: true`)?**
**A:** Next.js's default image optimizer acts as a proxy. If the source API (`fakestoreapi.com`) takes too long to respond, the Next.js server times out. By setting `unoptimized: true`, we allow the browser to fetch the image directly from the source, which is more reliable for this specific demo setup.

---

## 4. UI & Performance

**Q: How do you ensure the app is responsive on mobile?**
**A:** We use a mobile-first approach with Tailwind CSS. We also implemented a custom mobile navigation menu in the Header that uses a simple state toggle to show/hide links on smaller screens.

**Q: What are those "pulsing" boxes seen during page transitions?**
**A:** Those are **Skeleton Loaders**. They provide "perceived performance" by showing a grey placeholder that matches the layout of the content before it arrives, which feels faster and more stable to the user than a blank screen.

---

## 5. Security & Real-World Readiness

**Q: Is the authentication system secure for production?**
**A:** No, this is a **Mock Authentication** system for demo purposes. In a real-world app, we would use a service like NextAuth.js or Clerk, and passwords would be handled via secure tokens (JWT) and encrypted server-side.

**Q: How would you handle real payments?**
**A:** Currently, we have a mock checkout form. For a real app, we would integrate the **Stripe API** or **PayPal SDK**. We would send the cart items to a secure Server Action or API Route, create a "Payment Intent," and then use the provider's secure elements to handle the credit card data.

---

## 6. Future Scalability

**Q: How would you handle a catalog of 10,000+ products?**
**A:** We would implement **Pagination** or **Infinite Scroll** (using libraries like `react-query`). We would also move from client-side searching to server-side searching (e.g., using Algolia or a database full-text search) to ensure the client doesn't have to download the entire catalog at once.
