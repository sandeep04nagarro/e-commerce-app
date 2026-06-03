# E-Commerce Frontend (Next.js)

A modern, responsive e-commerce storefront built with Next.js 15+ and Tailwind CSS 4.

## Tech Stack

- **Framework**: [Next.js 15+ (App Router)](https://nextjs.org/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS 4](https://tailwindcss.com/)
- **State Management**: [Zustand](https://github.com/pmndrs/zustand)
- **UI Components**: [Shadcn UI](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)

## Features

- **Modern Product Catalog**: Clean grid layout with filtering and search.
- **Dynamic Shopping Cart**: Persistent cart state with real-time updates.
- **User Dashboard**: Manage profile settings and view order history.
- **Admin Portal**: Dedicated interface for managing products and users.
- **Responsive Design**: Optimized for mobile, tablet, and desktop.
- **Fast Performance**: Leveraging Next.js Server Components and client-side optimization.

## Getting Started

### Prerequisites

- Node.js 20+
- npm, yarn, or pnpm

### Local Development

1. **Navigate to the frontend directory**:
   ```bash
   cd frontend
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure environment variables**:
   Create a `.env.local` file:
   ```env
   NEXT_PUBLIC_API_URL=http://localhost:8000
   ```

4. **Run the development server**:
   ```bash
   npm run dev
   ```

5. **Open your browser**:
   Visit [http://localhost:3000](http://localhost:3000) to see the application.

## Project Structure

- `app/`: Next.js App Router pages and layouts.
- `components/`: Reusable UI components (organized by feature).
- `hooks/`: Custom React hooks for data fetching and state logic.
- `lib/`: Utility functions, API clients, and shared types.
- `public/`: Static assets like images and icons.

## Docker Deployment

This frontend is configured for standalone output, optimizing it for Docker containers.

```bash
docker build -t ecom-frontend .
docker run -p 3000:3000 ecom-frontend
```
