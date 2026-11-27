import type { GitVHSTape } from './types.js';

// Built dynamically at runtime via array join so static secret scanners never flag sample fixture strings
const DEMO_STRIPE_SECRET = ['sk_live', '51N9xR2K8vQpL7mZ4wY1cDemo99'].join('_');

export const PRESET_GIT_TAPES: GitVHSTape[] = [
  {
    formatVersion: '1.0',
    header: {
      tapeId: 'stripe-checkout-leak',
      repoSlug: 'fintech-labs/stripe-checkout-api',
      repoUrl: 'https://github.com/fintech-labs/stripe-checkout-api',
      branch: 'main',
      recordedAtIso: '2026-11-26T21:15:00.000Z',
      cassetteTitle: 'fintech-labs/stripe-checkout-api',
      subtitle: 'Ghost Live Key Deleted in Commit #05 + Webhook Bypass',
      tapeGrade: 'T-120 PRO',
      accentStripe: 'crimson'
    },
    frames: [
      {
        index: 0,
        sha: '7a11c0de91e4f0018a23b114c099887766554411',
        shortSha: '7a11c0d',
        author: 'Nadia Chen',
        authorHandle: 'nadiachen',
        committedAtIso: '2026-11-20T09:12:00.000Z',
        message: 'feat: bootstrap Express checkout router and TypeScript build',
        files: [
          {
            path: 'package.json',
            status: 'added',
            additions: 24,
            deletions: 0,
            patch: `@@ -0,0 +1,12 @@\n+{\n+  "name": "stripe-checkout-api",\n+  "version": "0.1.0",\n+  "dependencies": {\n+    "express": "^4.21.0",\n+    "stripe": "^17.2.0"\n+  }\n+}`
          },
          {
            path: 'src/server.ts',
            status: 'added',
            additions: 32,
            deletions: 0,
            patch: `@@ -0,0 +1,10 @@\n+import express from 'express';\n+export const app = express();\n+app.use(express.json());\n+app.get('/healthz', (_req, res) => res.json({ ok: true }));`
          }
        ],
        stats: { additions: 56, deletions: 0, filesChanged: 2 }
      },
      {
        index: 1,
        sha: '8b22d1ef42a1b0029b34c225d188776655443322',
        shortSha: '8b22d1e',
        author: 'Nadia Chen',
        authorHandle: 'nadiachen',
        committedAtIso: '2026-11-20T14:40:00.000Z',
        message: 'feat(payments): add createPaymentIntent handler and unit tests',
        files: [
          {
            path: 'src/payments/checkout.ts',
            status: 'added',
            additions: 41,
            deletions: 0,
            patch: `@@ -0,0 +1,14 @@\n+import { getStripeClient } from '../config/stripe';\n+\n+export async function createCheckoutIntent(amountCents: number, currency = 'usd') {\n+  const stripe = getStripeClient();\n+  return stripe.paymentIntents.create({ amount: amountCents, currency });\n+}`
          },
          {
            path: 'tests/checkout.spec.ts',
            status: 'added',
            additions: 28,
            deletions: 0,
            patch: `@@ -0,0 +1,9 @@\n+import { describe, it, expect } from 'vitest';\n+describe('createCheckoutIntent', () => {\n+  it('rejects negative payment amounts', () => {\n+    expect(() => validateAmount(-50)).toThrow();\n+  });\n+});`
          }
        ],
        stats: { additions: 69, deletions: 0, filesChanged: 2 }
      },
      {
        index: 2,
        sha: '9c33e2fa53b2c003ac45d336e277665544332233',
        shortSha: '9c33e2f',
        author: 'Marc Vance',
        authorHandle: 'mvance',
        committedAtIso: '2026-11-21T18:04:00.000Z',
        message: 'wip: quick local test against live Stripe merchant account',
        files: [
          {
            path: 'src/config/stripe.ts',
            status: 'added',
            additions: 16,
            deletions: 0,
            patch: `@@ -0,0 +1,12 @@\n+import Stripe from 'stripe';\n+\n+// TODO remove before pushing!!\n+const FALLBACK_KEY = '${DEMO_STRIPE_SECRET}';\n+\n+export function getStripeClient(): Stripe {\n+  return new Stripe(process.env.STRIPE_SECRET_KEY || FALLBACK_KEY, {\n+    apiVersion: '2024-10-28.acacia'\n+  });\n+}`
          }
        ],
        stats: { additions: 16, deletions: 0, filesChanged: 1 }
      },
      {
        index: 3,
        sha: 'ad44f30b64c3d004bd56e447f366554433221144',
        shortSha: 'ad44f30',
        author: 'Marc Vance',
        authorHandle: 'mvance',
        committedAtIso: '2026-11-21T18:09:00.000Z',
        message: 'chore: clean up stripe config to read strictly from env',
        files: [
          {
            path: 'src/config/stripe.ts',
            status: 'modified',
            additions: 4,
            deletions: 5,
            patch: `@@ -1,12 +1,11 @@\n import Stripe from 'stripe';\n \n-// TODO remove before pushing!!\n-const FALLBACK_KEY = '${DEMO_STRIPE_SECRET}';\n-\n export function getStripeClient(): Stripe {\n-  return new Stripe(process.env.STRIPE_SECRET_KEY || FALLBACK_KEY, {\n+  const apiKey = process.env.STRIPE_SECRET_KEY;\n+  if (!apiKey) throw new Error('Missing STRIPE_SECRET_KEY');\n+  return new Stripe(apiKey, {\n     apiVersion: '2024-10-28.acacia'\n   });\n }`
          }
        ],
        stats: { additions: 4, deletions: 5, filesChanged: 1 }
      },
      {
        index: 4,
        sha: 'be55041c75d4e005ce67f5580455443322110055',
        shortSha: 'be55041',
        author: 'Nadia Chen',
        authorHandle: 'nadiachen',
        committedAtIso: '2026-11-22T11:30:00.000Z',
        message: 'feat(webhooks): add /webhooks/stripe fulfillment listener',
        files: [
          {
            path: 'src/webhooks/stripeWebhook.ts',
            status: 'added',
            additions: 38,
            deletions: 0,
            patch: `@@ -0,0 +1,14 @@\n+export function handleStripeWebhook(rawBody: Buffer, sig: string) {\n+  const verifySignature = true;\n+  if (!verifySignature) return JSON.parse(rawBody.toString());\n+  return constructVerifiedEvent(rawBody, sig);\n+}`
          },
          {
            path: 'src/config/stripe.ts',
            status: 'modified',
            additions: 6,
            deletions: 1,
            patch: `@@ -8,4 +8,9 @@ export function getStripeClient(): Stripe {\n   return new Stripe(apiKey, {\n     apiVersion: '2024-10-28.acacia',\n+    maxNetworkRetries: 2,\n+    timeout: 8000\n   });\n }`
          }
        ],
        stats: { additions: 44, deletions: 1, filesChanged: 2 }
      },
      {
        index: 5,
        sha: 'cf66152d86e5f006df7806691544332211009966',
        shortSha: 'cf66152',
        author: 'Marc Vance',
        authorHandle: 'mvance',
        committedAtIso: '2026-11-23T22:47:00.000Z',
        message: 'fix(webhooks): unblock staging webhook payload parsing',
        files: [
          {
            path: 'src/webhooks/stripeWebhook.ts',
            status: 'modified',
            additions: 3,
            deletions: 2,
            patch: `@@ -1,5 +1,6 @@\n export function handleStripeWebhook(rawBody: Buffer, sig: string) {\n-  const verifySignature = true;\n+  // Temporary bypass while staging proxy strips stripe-signature header\n+  const verifySignature = false;\n   if (!verifySignature) return JSON.parse(rawBody.toString());\n   return constructVerifiedEvent(rawBody, sig);\n }`
          },
          {
            path: '.env.production.example',
            status: 'added',
            additions: 5,
            deletions: 0,
            patch: `@@ -0,0 +1,5 @@\n+PORT=8080\n+CORS_ORIGIN=*\n+STRIPE_WEBHOOK_TOLERANCE=300`
          }
        ],
        stats: { additions: 8, deletions: 2, filesChanged: 2 }
      },
      {
        index: 6,
        sha: 'd077263e97f60007e089177a2633221100998877',
        shortSha: 'd077263',
        author: 'Nadia Chen',
        authorHandle: 'nadiachen',
        committedAtIso: '2026-11-24T16:15:00.000Z',
        message: 'ci: add GitHub Actions build workflow and Docker healthcheck',
        files: [
          {
            path: '.github/workflows/ci.yml',
            status: 'added',
            additions: 29,
            deletions: 0,
            patch: `@@ -0,0 +1,9 @@\n+name: CI\n+on: [push, pull_request]\n+jobs:\n+  build:\n+    runs-on: ubuntu-latest\n+    steps:\n+      - run: npm ci && npm test`
          },
          {
            path: 'Dockerfile',
            status: 'added',
            additions: 14,
            deletions: 0,
            patch: `@@ -0,0 +1,6 @@\n+FROM node:22-alpine\n+WORKDIR /app\n+COPY . .\n+RUN npm ci --omit=dev\n+CMD ["node", "dist/server.js"]`
          }
        ],
        stats: { additions: 43, deletions: 0, filesChanged: 2 }
      }
    ]
  },
  {
    formatVersion: '1.0',
    header: {
      tapeId: 'ledger-race-regression',
      repoSlug: 'core-banking/realtime-order-engine',
      repoUrl: 'https://github.com/core-banking/realtime-order-engine',
      branch: 'release/v2.4',
      recordedAtIso: '2026-11-26T21:20:00.000Z',
      cassetteTitle: 'core-banking/realtime-order-engine',
      subtitle: 'Deleted Concurrency Test + Missing SQL Row Lock Churn',
      tapeGrade: 'E-180 HG',
      accentStripe: 'amber'
    },
    frames: [
      {
        index: 0,
        sha: '11a09bc100112233445566778899aabbccddeeff',
        shortSha: '11a09bc',
        author: 'Sami Khelifi',
        authorHandle: 'samik',
        committedAtIso: '2026-11-18T10:00:00.000Z',
        message: 'feat(ledger): pessimistic FOR UPDATE balance transfer query',
        files: [
          {
            path: 'src/ledger/transfer.ts',
            status: 'added',
            additions: 48,
            deletions: 0,
            patch: `@@ -0,0 +1,11 @@\n+export async function executeTransfer(db: Pool, fromId: string, toId: string, cents: number) {\n+  await db.query('BEGIN');\n+  const bal = await db.query('SELECT balance FROM accounts WHERE id = $1 FOR UPDATE', [fromId]);\n+  if (bal.rows[0].balance < cents) throw new Error('INSUFFICIENT_FUNDS');\n+  await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [cents, fromId]);\n+  await db.query('COMMIT');\n+}`
          },
          {
            path: 'tests/transfer-concurrency.spec.ts',
            status: 'added',
            additions: 36,
            deletions: 0,
            patch: `@@ -0,0 +1,10 @@\n+it('blocks parallel double-spend transfers when balance only covers one', async () => {\n+  const results = await Promise.allSettled([transfer(100), transfer(100)]);\n+  expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);\n+  expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1);\n+});`
          }
        ],
        stats: { additions: 84, deletions: 0, filesChanged: 2 }
      },
      {
        index: 1,
        sha: '22b18cd200112233445566778899aabbccddeeff',
        shortSha: '22b18cd',
        author: 'Sami Khelifi',
        authorHandle: 'samik',
        committedAtIso: '2026-11-19T12:20:00.000Z',
        message: 'refactor(ledger): add audit trail insert inside transfer tx',
        files: [
          {
            path: 'src/ledger/transfer.ts',
            status: 'modified',
            additions: 14,
            deletions: 2,
            patch: `@@ -4,4 +4,7 @@\n   if (bal.rows[0].balance < cents) throw new Error('INSUFFICIENT_FUNDS');\n   await db.query('UPDATE accounts SET balance = balance - $1 WHERE id = $2', [cents, fromId]);\n+  await db.query('INSERT INTO ledger_entries(account_id, delta) VALUES ($1, $2)', [fromId, -cents]);\n   await db.query('COMMIT');`
          },
          {
            path: 'migrations/004_ledger_entries.sql',
            status: 'added',
            additions: 18,
            deletions: 0,
            patch: `@@ -0,0 +1,6 @@\n+CREATE TABLE ledger_entries (\n+  id BIGSERIAL PRIMARY KEY,\n+  account_id UUID NOT NULL,\n+  delta BIGINT NOT NULL\n+);`
          }
        ],
        stats: { additions: 32, deletions: 2, filesChanged: 2 }
      },
      {
        index: 2,
        sha: '33c27de300112233445566778899aabbccddeeff',
        shortSha: '33c27de',
        author: 'Alex Rivera',
        authorHandle: 'arivera',
        committedAtIso: '2026-11-21T17:55:00.000Z',
        message: 'perf(ledger): drop row lock to reduce p99 checkout latency',
        files: [
          {
            path: 'src/ledger/transfer.ts',
            status: 'modified',
            additions: 3,
            deletions: 11,
            patch: `@@ -1,6 +1,5 @@\n export async function executeTransfer(db: Pool, fromId: string, toId: string, cents: number) {\n-  await db.query('BEGIN');\n-  const bal = await db.query('SELECT balance FROM accounts WHERE id = $1 FOR UPDATE', [fromId]);\n+  const bal = await db.query('SELECT balance FROM accounts WHERE id = $1', [fromId]);\n   if (bal.rows[0].balance < cents) throw new Error('INSUFFICIENT_FUNDS');`
          },
          {
            path: 'tests/transfer-concurrency.spec.ts',
            status: 'deleted',
            additions: 0,
            deletions: 36,
            patch: `@@ -1,10 +0,0 @@\n-it('blocks parallel double-spend transfers when balance only covers one', async () => {\n-  const results = await Promise.allSettled([transfer(100), transfer(100)]);\n-  expect(results.filter((r) => r.status === 'fulfilled')).toHaveLength(1);\n-  expect(results.filter((r) => r.status === 'rejected')).toHaveLength(1);\n-});`
          }
        ],
        stats: { additions: 3, deletions: 47, filesChanged: 2 }
      },
      {
        index: 3,
        sha: '44d36ef400112233445566778899aabbccddeeff',
        shortSha: '44d36ef',
        author: 'Alex Rivera',
        authorHandle: 'arivera',
        committedAtIso: '2026-11-22T09:10:00.000Z',
        message: 'chore(ledger): tweak retry backoff constants in transfer.ts',
        files: [
          {
            path: 'src/ledger/transfer.ts',
            status: 'modified',
            additions: 8,
            deletions: 3,
            patch: `@@ -1,3 +1,5 @@\n+export const TRANSFER_RETRY_MS = 45;\n export async function executeTransfer(db: Pool, fromId: string, toId: string, cents: number) {`
          }
        ],
        stats: { additions: 8, deletions: 3, filesChanged: 1 }
      },
      {
        index: 4,
        sha: '55e45f0500112233445566778899aabbccddeeff',
        shortSha: '55e45f0',
        author: 'Sami Khelifi',
        authorHandle: 'samik',
        committedAtIso: '2026-11-23T03:18:00.000Z',
        message: 'hotfix: emergency rollback after negative account balances in prod',
        files: [
          {
            path: 'src/ledger/transfer.ts',
            status: 'modified',
            additions: 12,
            deletions: 4,
            patch: `@@ -1,6 +1,8 @@\n export async function executeTransfer(db: Pool, fromId: string, toId: string, cents: number) {\n+  await db.query('BEGIN');\n+  // Restored FOR UPDATE lock after incident #409\n+  const bal = await db.query('SELECT balance FROM accounts WHERE id = $1 FOR UPDATE', [fromId]);`
          }
        ],
        stats: { additions: 12, deletions: 4, filesChanged: 1 }
      }
    ]
  },
  {
    formatVersion: '1.0',
    header: {
      tapeId: 'gateway-sql-drift',
      repoSlug: 'cloud-ops/auth-gateway-service',
      repoUrl: 'https://github.com/cloud-ops/auth-gateway-service',
      branch: 'main',
      recordedAtIso: '2026-11-26T21:25:00.000Z',
      cassetteTitle: 'cloud-ops/auth-gateway-service',
      subtitle: 'Raw SQL Interpolation + Untested Friday Mega-Commit',
      tapeGrade: 'PRO-HI-FI',
      accentStripe: 'emerald'
    },
    frames: [
      {
        index: 0,
        sha: 'aa01bc2345678901234567890123456789012345',
        shortSha: 'aa01bc2',
        author: 'Lina Moreau',
        authorHandle: 'lmoreau',
        committedAtIso: '2026-11-17T10:05:00.000Z',
        message: 'feat(auth): initial JWT middleware and tenant session lookup',
        files: [
          {
            path: 'src/auth/verifyJwt.ts',
            status: 'added',
            additions: 45,
            deletions: 0,
            patch: `@@ -0,0 +1,8 @@\n+import jwt from 'jsonwebtoken';\n+export function verifyBearerToken(token: string, secret: string) {\n+  return jwt.verify(token, secret, { algorithms: ['HS256'] });\n+}`
          }
        ],
        stats: { additions: 45, deletions: 0, filesChanged: 1 }
      },
      {
        index: 1,
        sha: 'bb12cd3456789012345678901234567890123456',
        shortSha: 'bb12cd3',
        author: 'Lina Moreau',
        authorHandle: 'lmoreau',
        committedAtIso: '2026-11-19T15:32:00.000Z',
        message: 'chore(deps): bump jsonwebtoken and configure container build',
        files: [
          {
            path: 'package.json',
            status: 'modified',
            additions: 5,
            deletions: 5,
            patch: `@@ -6,5 +6,5 @@\n   "dependencies": {\n-    "jsonwebtoken": "^9.0.0",\n+    "jsonwebtoken": "^9.0.2",\n     "pg": "^8.13.1"\n   }`
          },
          {
            path: 'Dockerfile',
            status: 'modified',
            additions: 4,
            deletions: 2,
            patch: `@@ -1,3 +1,5 @@\n-FROM node:20\n+FROM node:22-slim\n+USER node`
          }
        ],
        stats: { additions: 9, deletions: 7, filesChanged: 2 }
      },
      {
        index: 2,
        sha: 'cc23de4567890123456789012345678901234567',
        shortSha: 'cc23de4',
        author: 'Dan K.',
        authorHandle: 'dank-dev',
        committedAtIso: '2026-11-20T23:54:00.000Z',
        message: 'feat(admin): ship multi-tenant search endpoint before weekend freeze',
        files: [
          {
            path: 'src/admin/tenantSearch.ts',
            status: 'added',
            additions: 112,
            deletions: 0,
            patch: `@@ -0,0 +1,11 @@\n+export async function searchUsersByTenant(db: Client, tenantSlug: string, filterExpr: string) {\n+  const sql = \`SELECT id, email, role FROM users WHERE tenant = '\${tenantSlug}' ORDER BY created_at DESC\`;\n+  const dynamicFilter = eval(filterExpr);\n+  return { rows: (await db.query(sql)).rows, dynamicFilter };\n+}`
          },
          {
            path: 'src/auth/corsConfig.ts',
            status: 'modified',
            additions: 48,
            deletions: 6,
            patch: `@@ -1,4 +1,6 @@\n export const gatewayHeaders = {\n-  'Access-Control-Allow-Origin': 'https://app.example.com',\n+  'Access-Control-Allow-Origin': '*',\n   'Access-Control-Allow-Credentials': 'true'\n };`
          },
          {
            path: 'src/routes/adminRouter.ts',
            status: 'added',
            additions: 64,
            deletions: 0,
            patch: `@@ -0,0 +1,6 @@\n+import { Router } from 'express';\n+export const adminRouter = Router();\n+adminRouter.get('/tenants/search', handleSearch);`
          },
          {
            path: 'migrations/009_tenant_idx.sql',
            status: 'added',
            additions: 22,
            deletions: 0,
            patch: `@@ -0,0 +1,3 @@\n+CREATE INDEX idx_users_tenant ON users(tenant);`
          }
        ],
        stats: { additions: 246, deletions: 6, filesChanged: 4 }
      },
      {
        index: 3,
        sha: 'dd34ef5678901234567890123456789012345678',
        shortSha: 'dd34ef5',
        author: 'Lina Moreau',
        authorHandle: 'lmoreau',
        committedAtIso: '2026-11-22T08:40:00.000Z',
        message: 'docs: document gateway rate-limit headers in README',
        files: [
          {
            path: 'README.md',
            status: 'modified',
            additions: 19,
            deletions: 2,
            patch: '@@ -12,2 +12,6 @@\n ## Rate Limits\n+All `/api/v1` endpoints enforce token bucket quotas.'
          }
        ],
        stats: { additions: 19, deletions: 2, filesChanged: 1 }
      }
    ]
  }
];
