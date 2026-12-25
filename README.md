# InvoiceFlow

A multi-tenant invoicing app for small businesses. Create an invoice, email it as a PDF, share a payment link, and see what is still unpaid.

**Stack:** MongoDB, Express 5, React 19, Node.js, Tailwind CSS, Zustand

## Features

- **Invoices:** line items, automatic numbering, PDF export, email delivery, and a status flow (draft, sent, viewed, paid, overdue, cancelled)
- **Payments:** Razorpay payment links; a signed webhook marks the invoice paid
- **Clients:** search, GSTIN and phone validation, soft delete
- **Teams:** each organization sees only its own data; owner, member and viewer roles; invite links
- **Plans:** Free (10 invoices a month) and Pro (unlimited invoices and AI tools)
- **AI:** payment reminders and invoice summaries through any OpenAI-compatible provider (default: Groq)
- **Dashboard:** outstanding, overdue and paid totals, with six months of revenue
- **Daily job:** marks unpaid invoices as overdue after the due date

## Run it locally

You need Node.js 20.19+ (or 22.12+) and a MongoDB connection string.

```bash
# API on http://localhost:5000
cd Backend
npm install
cp .env.example .env    # fill in MONGO_URI and both token secrets
npm run dev

# App on http://localhost:5173, in a second terminal
cd Frontend
npm install
npm run dev
```

Email, Razorpay and AI are optional. Without their keys, those buttons show a "not configured" message and everything else works.

## Project structure

```
Backend/
  config/        database, mail, Razorpay, LLM, plans, env checks
  routes/        URL and middleware for each endpoint
  validators/    input rules
  middleware/    auth, roles, plan limits, rate limits, errors
  controllers/   request handling
  services/      PDF, email, payments, AI, stats
  models/        Mongoose schemas and indexes
  jobs/          overdue invoice job
  tests/         Jest and Supertest
Frontend/src/
  api/           Axios client with automatic token refresh
  store/         Zustand stores
  hooks/         data fetching, forms, URL filters
  components/    UI, layout and feature components
  pages/         one file per screen
```

## Security

- Access and refresh tokens live in `httpOnly`, `SameSite=Strict` cookies; refresh tokens rotate and are stored hashed
- Every query is scoped to the user's organization, and request fields are allow-listed
- Helmet, strict CORS, rate limits, input validation and NoSQL operator stripping
- Webhooks are verified with HMAC-SHA256 and are safe to receive twice
- The server refuses to start in production with missing or weak secrets

## Tests

```bash
cd Backend && npm test
cd Frontend && npm run lint && npm run build
```

Backend tests use an in-memory MongoDB, so they never touch your database. GitHub Actions runs all of the above on every push.

## API

Base URL: `/api/v1`. Import [the Postman collection](Backend/postman/InvoiceFlow.postman_collection.json) for every endpoint with sample bodies.

| Path | Purpose |
| --- | --- |
| `/auth` | register, login, refresh, logout, accept invite |
| `/organization`, `/team` | business details, members and invites |
| `/clients` | client CRUD and search |
| `/invoices` | invoice CRUD, status, PDF, email, stats |
| `/payments`, `/billing` | payment links and plan upgrade |
| `/ai` | reminders and summaries (Pro) |
| `/webhooks/razorpay` | payment confirmation |

## Deploy

1. **API (Railway):** set the root directory to `Backend` and add the variables from `.env.example`. Use `NODE_ENV=production`, your app's URL as `CLIENT_URL`, and `TRUST_PROXY=2`.
2. **App (Vercel):** set the root directory to `Frontend` and replace `YOUR-BACKEND` in `vercel.json` with your Railway domain. API calls go through this rewrite so cookies stay same-site.
3. **Razorpay:** add a webhook to `https://<api-domain>/api/v1/webhooks/razorpay` for the `payment_link.paid` event.
