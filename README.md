# AI AI captain! ⛵🦑

A demo of an AI-native e-shop by [Deep Tail Tech](https://deeptail.tech), built for the talk **"Don't buy an eShop. Build one."**
The store is fictional (a Greek chandlery); brands and price levels are realistic. Its AI shopping assistant is **Captain Kalamari**.

Architecture: a custom, dependency-free front end and API on **Vercel**, with **Shopify running headless** behind it for products, stock, checkout, orders and payments. Claude (Anthropic) powers the assistant and the listing generator; the Vercel AI Gateway powers the studio render.

## What's inside

| Part | URL | What it shows |
|---|---|---|
| Shop | `/` | Classic keyword search and "customers also bought", next to **Captain Kalamari**, an agentic assistant grounded in the catalog. It proposes bundles; the store, not the AI, computes totals. |
| Back office | `/#backoffice` | Photo in, listing out: Greek / English / Italian copy, specs (visible vs inferred), SEO, alt text, a price range and questions for the owner, plus an AI studio render. **Publish** creates the product in Shopify. |
| Agents | `/#agent` | The store is an **MCP server**. Any AI agent (Claude, ChatGPT…) can search, compare and create a checkout; the human pays on Shopify's checkout. |

Machine endpoints: `/api/mcp` (MCP, Streamable HTTP), `/api/products` (catalog JSON), `/.well-known/ucp` (illustrative commerce profile, not a certified UCP implementation).

## How it fits together

```
Shoppers ─────────┐
AI assistants ─MCP┼─▶  Vercel app (this repo)  ──▶ Anthropic Claude API   (chat, listings)
Shop owner ───────┘    public/  + api/          ──▶ Vercel AI Gateway      (studio renders)
                                                 ──▶ Shopify Admin API      (products, stock, draft orders)
                                                 ◀── Shopify hosted checkout (payments)
```

- `public/` — the storefront (plain HTML/JS, no build step). `classic.js` adds classic search and recommendations; `render.js` the studio render; `shopify.js` the headless Shopify glue.
- `api/` — Vercel serverless functions: `chat` (Captain Kalamari), `listing` (photo → listing), `render`, `mcp`, `products`, `shopify`, `ucp`, `health`.
- `lib/` — shared code: `catalog.js` (built-in demo catalog, used as fallback and for seeding), `source.js` (loads products from Shopify with a 30 s cache), `shopify.js` (Admin API client), `tools.js` (store tools shared by the assistant and the MCP server), `anthropic.js`, `http.js`.

Principle: **the AI suggests, the data decides.** Prices, stock and totals always come from the store's data, never from the model.

## Configuration (Vercel → Settings → Environment Variables)

| Variable | Needed for |
|---|---|
| `ANTHROPIC_API_KEY` | Live AI chat and listings (without it the app runs in scripted mode) |
| `ANTHROPIC_MODEL` | Optional, defaults to `claude-sonnet-5-5` |
| `SHOPIFY_STORE_DOMAIN` | e.g. `your-store.myshopify.com` |
| `SHOPIFY_CLIENT_ID`, `SHOPIFY_CLIENT_SECRET` | A Shopify Dev Dashboard app installed on the store (client credentials grant) |
| `SHOPIFY_API_VERSION` | Optional, defaults to `2026-10` |

Shopify app scopes: `read_products, write_products, read_inventory, write_inventory, read_locations, read_files, write_files, read_draft_orders, write_draft_orders, read_orders`.

Without Shopify variables the app runs on the built-in catalog and a demo checkout. Never commit secrets: see `.env.example`.

### First-time Shopify setup
1. Create a dev store and an app in the Shopify Dev Dashboard with the scopes above; install the app on the store.
2. Add the environment variables in Vercel and redeploy.
3. Copy the demo catalog into Shopify: `POST /api/shopify` with `{"action":"seed","offset":0}`, repeating with the returned `next` until it is `null`.
4. Products tagged `captain-kalamari` and set to Active are shown on the site.

## Run locally

```
node dev-server.mjs                                  # scripted mode, built-in catalog
ANTHROPIC_API_KEY=... node dev-server.mjs            # live AI
```

No dependencies and no build step.

## Deploys

The Vercel project is connected to this repository: every push to `main` deploys to production automatically. Environment variables live in Vercel, never in the repo.
