## Waitlist Counter Data Plan

### Goal
Update the on-page counter instantly whenever a new waitlist entry is written to the existing Convex `waitlist` table.

### Sources of truth
- Existing Convex deployment and its `waitlist` table (do not create a new table).
- Counter value = total rows in `waitlist` (or a filtered subset if needed).

### Two viable delivery paths
- Option A — Convex live queries (recommended): The client subscribes to a Convex query and updates in real time. No webhook needed.
- Option B — Webhook + server push: Convex posts a signed webhook to our Remix endpoint when a new row is inserted; the Remix server broadcasts an event to clients (e.g., via SSE). Useful if you need a server-mediated signal or analytics hooks.

---

## Option A — Convex live queries (recommended)

### Convex (existing repo)
1) Ensure a public query exists and returns the count:
   - Name suggestion: `waitlist:getCount`
   - Returns either a `number` or `{ count: number }`
   - If access must be restricted, use Convex auth and issue a user token; otherwise mark as public read.
2) (Optional) Add an index on `waitlist` if you plan to filter; for a straight count, this may not be necessary.

### Frontend (this Remix app)
1) Use the Convex React client (`convex/react`) with `ConvexProvider` and `useQuery` for `waitlist:getCount`.
   - Env: `VITE_CONVEX_URL=<your convex deployment URL>`
2) On mount, `useQuery` returns the current count and pushes updates as Convex mutates the `waitlist` table, providing instant updates with built-in reconnection.
3) SSR fallback: render an initial “skeleton” or 0 until the first client value arrives.

### Security & performance
- If the count is public, keep the query public; otherwise use auth tokens.
- Convex live queries are efficient; no polling required.

---

## Option B — Webhook + SSE broadcast

Use this if you must route updates through the Remix server or trigger side effects there.

### Convex (existing repo)
1) Create an action that runs whenever a waitlist entry is created (wrap your current mutation or add an after-hook):
   - On successful insert, POST to our Remix webhook endpoint with:
     - Headers: `X-Signature: <HMAC sha256>`
     - Body: `{ type: "waitlist.created", id: <doc id>, createdAt: <timestamp> }`
   - Compute `HMAC_SHA256(JSON.stringify(body), WEBHOOK_SECRET)`
2) Make the webhook URL configurable via Convex environment (dev/prod).

### Remix server (this app)
1) Webhook endpoint (already scaffolded: `POST /api/waitlist-webhook`):
   - Verify `X-Signature` using `WEBHOOK_SECRET`.
   - If valid, enqueue a broadcast event (in-memory pub-sub) and return 200.
2) SSE endpoint (add): `GET /api/events`:
   - Holds open a connection per client and sends `event: count\ndata: {"delta":1}\n\n` (or `data: {"type":"waitlist.created"}`) when broadcasts arrive.
3) Client subscription:
   - Open an `EventSource('/api/events')` and increment the local counter on each message, optionally refetching the authoritative count from Convex periodically.

### Data accuracy
- On page load, fetch the authoritative count from Convex.
- Apply SSE deltas for snappy UX.
- Periodically reconcile (e.g., every 60–120s) with Convex to correct any missed events.

### Security & resilience
- Strict HMAC verification; reject unsigned/invalid requests.
- Backoff and auto-reconnect SSE on the client.
- Rate-limit the webhook endpoint.

---

## Environment variables
- `VITE_CONVEX_URL` (public): Convex deployment URL used by the browser client.
- `WEBHOOK_SECRET` (server-only): shared secret for webhook HMAC verification (Option B).
- (Option B) `EVENTS_MAX_CLIENTS` (optional): cap for SSE clients per instance.

## Vercel deployment notes
- Set env vars for each environment (Preview/Production).
- If using Option B, ensure the SSE route uses the Vercel Edge/Node runtime that supports streaming responses (Node runtime recommended).

## Monitoring & logging
- Log webhook accepts/rejections (without secrets).
- Track SSE connection counts and disconnects.
- (Optional) Record a daily count snapshot for auditing.

## Testing plan
- Dev
  - Seed/insert a new entry in Convex; confirm live query updates instantly (Option A).
  - If Option B, trigger the Convex action and observe: webhook 200 -> SSE event received -> counter increments; reconcile job matches Convex count.
- Failure modes
  - Drop network: client should resume with latest value after reconnect.
  - Invalid signature: webhook rejects with 401.
  - Multiple clients open: all reflect updates concurrently.

## Rollout checklist
- [ ] Convex query `waitlist:getCount` exists and is accessible
- [ ] `VITE_CONVEX_URL` set in `.env.local` and Vercel
- [ ] (Option B) Convex action posts to Remix webhook
- [ ] (Option B) `WEBHOOK_SECRET` set on both sides
- [ ] (Option B) SSE endpoint added and subscribed by the client
- [ ] Load test: 100 concurrent clients receive updates
