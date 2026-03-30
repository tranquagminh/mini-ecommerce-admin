# Mini E-commerce Admin

Internal admin dashboard for managing the Mini E-commerce store.

## Tech Stack

- **Next.js 16** (App Router)
- **React 19** / TypeScript
- **Tailwind CSS 4**
- **Axios** — API client with auth interceptors
- **Zustand** — client state
- **TanStack React Table** — data tables
- **Lucide** — icons

## Pages

| Route                 | Status | Description                      |
| --------------------- | ------ | -------------------------------- |
| `/login`              | Live   | Admin JWT auth via user-service  |
| `/`                   | Mock   | Dashboard with placeholder stats |
| `/products`           | Live   | Product list, search, delete     |
| `/products/new`       | Live   | Create product                   |
| `/products/[id]`      | Live   | Product detail, image management |
| `/products/[id]/edit` | Live   | Edit product                     |
| `/categories`         | Live   | Category tree CRUD               |
| `/orders`             | Live   | Order list with filters          |
| `/users`              | Live   | User list                        |
| `/qa`                 | Live   | Q&A moderation                   |
| `/comments`           | Live   | Review moderation                |
| `/media`              | Mock   | Placeholder media library        |
| `/settings`           | Mock   | Placeholder settings             |

## Backend Services

The admin app talks to two Go microservices:

- **User Service** — `http://localhost:8081` (auth, users)
- **Product Service** — `http://localhost:8082` (products, categories, orders, reviews, Q&A)

Set via environment variables:

```
NEXT_PUBLIC_USER_SERVICE_URL=http://localhost:8081
NEXT_PUBLIC_PRODUCT_SERVICE_URL=http://localhost:8082
```

## Getting Started

```bash
npm install
npm run dev
```

Open http://localhost:3000. Requires the backend services to be running (see `MiniEcommerce-API/docker-compose.yml`).
