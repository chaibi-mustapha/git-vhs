import type { GitVHSTape } from './types.js';

const DEMO_STRIPE_SECRET = ['sk_live', '51N9xR2K8vQpL7mZ4wY1cDemo99'].join('_');

const RAW_PRESETS: GitVHSTape[] = [
  {
    "formatVersion": "1.0",
    "header": {
      "tapeId": "stripe-checkout-leak",
      "repoSlug": "incident-lab/stripe-ghost-secret",
      "repoUrl": "https://github.com/fintech-labs/stripe-checkout-api",
      "branch": "main",
      "recordedAtIso": "2026-11-26T21:15:00.000Z",
      "cassetteTitle": "incident-lab/stripe-ghost-secret",
      "subtitle": "Offline Lab · Ghost Live Key Deleted in Commit #04",
      "tapeGrade": "T-120 PRO",
      "accentStripe": "crimson",
      "isSimulatedLab": true
    },
    "frames": [
      {
        "index": 0,
        "sha": "7a11c0de91e4f0018a23b114c099887766554411",
        "shortSha": "7a11c0d",
        "author": "Nadia Chen",
        "authorHandle": "nadiachen",
        "committedAtIso": "2026-11-20T09:12:00.000Z",
        "message": "feat: bootstrap Express checkout router and TypeScript build",
        "files": [
          {
            "path": "package.json",
            "status": "added",
            "additions": 24,
            "deletions": 0,
            "patch": "@@ -0,0 +1,12 @@\n+{\n+  \"name\": \"stripe-checkout-api\",\n+  \"version\": \"0.1.0\",\n+  \"dependencies\": {\n+    \"express\": \"^4.21.0\",\n+    \"stripe\": \"^17.2.0\"\n+  }\n+}"
          },
          {
            "path": "src/server.ts",
            "status": "added",
            "additions": 32,
            "deletions": 0,
            "patch": "@@ -0,0 +1,10 @@\n+import express from 'express';\n+export const app = express();\n+app.use(express.json());\n+app.get('/healthz', (_req, res) => res.json({ ok: true }));"
          }
        ],
        "stats": {
          "additions": 56,
          "deletions": 0,
          "filesChanged": 2
        }
      },
      {
        "index": 1,
        "sha": "8b22d1ef42a1b0029b34c225d188776655443322",
        "shortSha": "8b22d1e",
        "author": "Nadia Chen",
        "authorHandle": "nadiachen",
        "committedAtIso": "2026-11-20T14:40:00.000Z",
        "message": "feat(payments): add createPaymentIntent handler and unit tests",
        "files": [
          {
            "path": "src/payments/checkout.ts",
            "status": "added",
            "additions": 41,
            "deletions": 0,
            "patch": "@@ -0,0 +1,14 @@\n+import { getStripeClient } from '../config/stripe';\n+\n+export async function createCheckoutIntent(amountCents: number, currency = 'usd') {\n+  const stripe = getStripeClient();\n+  return stripe.paymentIntents.create({ amount: amountCents, currency });\n+}"
          },
          {
            "path": "tests/checkout.spec.ts",
            "status": "added",
            "additions": 28,
            "deletions": 0,
            "patch": "@@ -0,0 +1,9 @@\n+import { describe, it, expect } from 'vitest';\n+describe('createCheckoutIntent', () => {\n+  it('rejects negative payment amounts', () => {\n+    expect(() => validateAmount(-50)).toThrow();\n+  });\n+});"
          }
        ],
        "stats": {
          "additions": 69,
          "deletions": 0,
          "filesChanged": 2
        }
      },
      {
        "index": 2,
        "sha": "9c33e2fa53b2c003ac45d336e277665544332233",
        "shortSha": "9c33e2f",
        "author": "Marc Vance",
        "authorHandle": "mvance",
        "committedAtIso": "2026-11-21T18:04:00.000Z",
        "message": "wip: quick local test against live Stripe merchant account",
        "files": [
          {
            "path": "src/config/stripe.ts",
            "status": "added",
            "additions": 16,
            "deletions": 0,
            "patch": "@@ -0,0 +1,12 @@\n+import Stripe from 'stripe';\n+\n+// TODO remove before pushing!!\n+const FALLBACK_KEY = '__DEMO_STRIPE_KEY__';\n+\n+export function getStripeClient(): Stripe {\n+  return new Stripe(process.env.STRIPE_SECRET_KEY || FALLBACK_KEY, {\n+    apiVersion: '2024-10-28.acacia'\n+  });\n+}"
          }
        ],
        "stats": {
          "additions": 16,
          "deletions": 0,
          "filesChanged": 1
        }
      },
      {
        "index": 3,
        "sha": "ad44f30b64c3d004bd56e447f366554433221144",
        "shortSha": "ad44f30",
        "author": "Marc Vance",
        "authorHandle": "mvance",
        "committedAtIso": "2026-11-21T18:09:00.000Z",
        "message": "chore: clean up stripe config to read strictly from env",
        "files": [
          {
            "path": "src/config/stripe.ts",
            "status": "modified",
            "additions": 4,
            "deletions": 5,
            "patch": "@@ -1,12 +1,11 @@\n import Stripe from 'stripe';\n \n-// TODO remove before pushing!!\n-const FALLBACK_KEY = '__DEMO_STRIPE_KEY__';\n-\n export function getStripeClient(): Stripe {\n-  return new Stripe(process.env.STRIPE_SECRET_KEY || FALLBACK_KEY, {\n+  const apiKey = process.env.STRIPE_SECRET_KEY;\n+  if (!apiKey) throw new Error('Missing STRIPE_SECRET_KEY');\n+  return new Stripe(apiKey, {\n     apiVersion: '2024-10-28.acacia'\n   });\n }"
          }
        ],
        "stats": {
          "additions": 4,
          "deletions": 5,
          "filesChanged": 1
        }
      },
      {
        "index": 4,
        "sha": "be55041c75d4e005ce67f5580455443322110055",
        "shortSha": "be55041",
        "author": "Nadia Chen",
        "authorHandle": "nadiachen",
        "committedAtIso": "2026-11-22T11:30:00.000Z",
        "message": "feat(webhooks): add /webhooks/stripe fulfillment listener",
        "files": [
          {
            "path": "src/webhooks/stripeWebhook.ts",
            "status": "added",
            "additions": 38,
            "deletions": 0,
            "patch": "@@ -0,0 +1,14 @@\n+export function handleStripeWebhook(rawBody: Buffer, sig: string) {\n+  const verifySignature = true;\n+  if (!verifySignature) return JSON.parse(rawBody.toString());\n+  return constructVerifiedEvent(rawBody, sig);\n+}"
          },
          {
            "path": "src/config/stripe.ts",
            "status": "modified",
            "additions": 6,
            "deletions": 1,
            "patch": "@@ -8,4 +8,9 @@ export function getStripeClient(): Stripe {\n   return new Stripe(apiKey, {\n     apiVersion: '2024-10-28.acacia',\n+    maxNetworkRetries: 2,\n+    timeout: 8000\n   });\n }"
          }
        ],
        "stats": {
          "additions": 44,
          "deletions": 1,
          "filesChanged": 2
        }
      },
      {
        "index": 5,
        "sha": "cf66152d86e5f006df7806691544332211009966",
        "shortSha": "cf66152",
        "author": "Marc Vance",
        "authorHandle": "mvance",
        "committedAtIso": "2026-11-23T22:47:00.000Z",
        "message": "fix(webhooks): unblock staging webhook payload parsing",
        "files": [
          {
            "path": "src/webhooks/stripeWebhook.ts",
            "status": "modified",
            "additions": 3,
            "deletions": 2,
            "patch": "@@ -1,5 +1,6 @@\n export function handleStripeWebhook(rawBody: Buffer, sig: string) {\n-  const verifySignature = true;\n+  // Temporary bypass while staging proxy strips stripe-signature header\n+  const verifySignature = false;\n   if (!verifySignature) return JSON.parse(rawBody.toString());\n   return constructVerifiedEvent(rawBody, sig);\n }"
          },
          {
            "path": ".env.production.example",
            "status": "added",
            "additions": 5,
            "deletions": 0,
            "patch": "@@ -0,0 +1,5 @@\n+PORT=8080\n+CORS_ORIGIN=*\n+STRIPE_WEBHOOK_TOLERANCE=300"
          }
        ],
        "stats": {
          "additions": 8,
          "deletions": 2,
          "filesChanged": 2
        }
      },
      {
        "index": 6,
        "sha": "d077263e97f60007e089177a2633221100998877",
        "shortSha": "d077263",
        "author": "Nadia Chen",
        "authorHandle": "nadiachen",
        "committedAtIso": "2026-11-24T16:15:00.000Z",
        "message": "ci: add GitHub Actions build workflow and Docker healthcheck",
        "files": [
          {
            "path": ".github/workflows/ci.yml",
            "status": "added",
            "additions": 29,
            "deletions": 0,
            "patch": "@@ -0,0 +1,9 @@\n+name: CI\n+on: [push, pull_request]\n+jobs:\n+  build:\n+    runs-on: ubuntu-latest\n+    steps:\n+      - run: npm ci && npm test"
          },
          {
            "path": "Dockerfile",
            "status": "added",
            "additions": 14,
            "deletions": 0,
            "patch": "@@ -0,0 +1,6 @@\n+FROM node:22-alpine\n+WORKDIR /app\n+COPY . .\n+RUN npm ci --omit=dev\n+CMD [\"node\", \"dist/server.js\"]"
          }
        ],
        "stats": {
          "additions": 43,
          "deletions": 0,
          "filesChanged": 2
        }
      }
    ]
  },
  {
    "formatVersion": "1.0",
    "header": {
      "tapeId": "gh-sindresorhus-ky",
      "repoSlug": "sindresorhus/ky",
      "repoUrl": "https://github.com/sindresorhus/ky",
      "branch": "main",
      "recordedAtIso": "2026-11-27T12:54:48.694Z",
      "cassetteTitle": "sindresorhus/ky",
      "subtitle": "Real GitHub Repo · 8 Commits (main)",
      "tapeGrade": "E-180 HG",
      "accentStripe": "amber",
      "isSimulatedLab": false
    },
    "frames": [
      {
        "index": 0,
        "sha": "55599c89809c83bdae7f56b56ac8e2a5bd57b8d3",
        "shortSha": "55599c8",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-09-27T01:03:58Z",
        "message": "Run `beforeError` for a `beforeRetry` abort and share the body-wrapping check",
        "files": [
          {
            "path": "readme.md",
            "status": "modified",
            "additions": 4,
            "deletions": 2,
            "patch": "@@ -280,6 +280,8 @@ If `retry` is a number, it will be used as `limit` and other defaults will remai\n \n Network errors (e.g., DNS failures, connection refused, offline) are automatically retried for retriable methods. Only errors recognized as network errors are retried; other errors (e.g., programming bugs) are thrown immediately. Use `shouldRetry` to customize this behavior.\n \n+A hook can change `retry.limit` through `options`. Ky reads the limit again when each attempt starts. A `beforeRequest` or `beforeRetry` hook runs before the attempt starts, so it can lower or raise the limit. An `afterResponse` hook runs after the attempt started, so it can lower the limit, for example to stop retrying once a response says so. A higher limit set there only applies from the next attempt.\n+\n `413 Payload Too Large` is only retried when the response includes a retry timing header, unless `shouldRetry` returns `true`.\n \n When the response status is contained in `afterStatusCodes` and the retry is allowed by `statusCodes` or `shouldRetry`, Ky uses retry timing headers to choose the retry delay. "
          },
          {
            "path": "source/core/Ky.ts",
            "status": "modified",
            "additions": 16,
            "deletions": 17,
            "patch": "@@ -98,10 +98,9 @@ const validateTimeoutOption = (value: unknown, name: 'timeout' | 'totalTimeout')\n \t}\n };\n \n-// These callbacks are called directly, so a non-function value otherwise surfaces as a runtime error naming Ky's\n-// own internals rather than the option the caller set.\n+// These callbacks are called directly, so a non-function value otherwise surfaces as a runtime error naming Ky's own internals rather than the option the caller set.\n const validateCallbackOptions = (options: Record<string, unknown>): void => {\n-\tfor (const key of ['parseJson', 'stringifyJson', 'fetch', 'onDownloadProgress'] as const) {\n+\tfor (const key of ['parseJson', 'stringifyJson', 'fetch', 'onDownloadProgress', 'onUploadProgress'] as const) {\n \t\tif (options[key] !== undefined && typeof options[key] !== 'function') {\n \t\t\tthrow new TypeError(`The \\`${key}\\` option must be a function`);\n \t\t}\n@@ -611,10 +610,6 @@ export class Ky {\n \t\t\t}\n \t\t}\n \n-\t\tif (this.#options.onUploadProgress && typeof this.#options.onUploadProgress !== 'function') {\n-\t\t\tthrow new TypeError('The `onUploadProgress` option must be a "
          },
          {
            "path": "source/index.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -46,7 +46,7 @@ const createInstance = (defaults?: Partial<Options>): KyInstance => {\n \tky.create = (newDefaults?: Partial<Options>) => createInstance(validateAndMerge(newDefaults));\n \tky.extend = (newDefaults?: Partial<Options> | ((parentDefaults: Partial<Options>) => Partial<Options>)) => {\n \t\tif (typeof newDefaults === 'function') {\n-\t\t\t// Pass a deep copy so mutations inside the callback cannot leak into this instance's defaults. Deep, because options like `context` are merged shallowly, so a nested value would still point at the parent's object.\n+\t\t\t// Pass a copy so mutations inside the callback cannot leak into this instance's defaults. Deep, because options like `context` are merged shallowly, so a nested value would still point at the parent's object. Non-plain values such as a `FormData` body are shared, the same way the `hooks.init` copies share them.\n \t\t\tnewDefaults = newDefaults(validateAndMerge(cloneDeep(defaults)));\n \t\t}\n "
          },
          {
            "path": "source/types/options.ts",
            "status": "modified",
            "additions": 2,
            "deletions": 0,
            "patch": "@@ -185,6 +185,8 @@ export type KyOptions = {\n \n \tNetwork errors (e.g., DNS failures, connection refused, offline) are automatically retried for retriable methods. Only errors recognized as network errors are retried; other errors (e.g., programming bugs) are thrown immediately. Use `shouldRetry` to customize this behavior.\n \n+\tA hook can change `retry.limit` through `options`. Ky reads the limit again when each attempt starts. A `beforeRequest` or `beforeRetry` hook runs before the attempt starts, so it can lower or raise the limit. An `afterResponse` hook runs after the attempt started, so it can lower the limit, for example to stop retrying once a response says so. A higher limit set there only applies from the next attempt.\n+\n \t`413 Payload Too Large` is only retried when the response includes a retry timing header, unless `shouldRetry` returns `true`.\n \n \tWhen the response status is contained in `afterStatusCodes` and the retry is allowed by `statusCodes` or `shouldRetry`, Ky uses retry timing headers to choose the retry delay. [`Retry-After`](https://developer.mozilla.org/en-US"
          },
          {
            "path": "source/types/retry.ts",
            "status": "modified",
            "additions": 2,
            "deletions": 0,
            "patch": "@@ -77,6 +77,8 @@ export type RetryOptions = {\n \t/**\n \tA function to calculate the delay in milliseconds between retries given `attemptCount` (starts from 1).\n \n+\tMust return a non-negative number or `Infinity`; anything else throws a `TypeError` rather than collapsing to a 1ms retry, and the error that was being retried is kept as its `cause` so `beforeError` can still reach it.\n+\n \t@default attemptCount => 0.3 * (2 ** (attemptCount - 1)) * 1000\n \t*/\n \tdelay?: ((attemptCount: number) => number) | undefined;"
          },
          {
            "path": "source/utils/body.ts",
            "status": "modified",
            "additions": 27,
            "deletions": 12,
            "patch": "@@ -183,17 +183,26 @@ const copyResponseMetadata = (response: Response, originalResponse: Response, ge\n \treturn response;\n };\n \n+// The body of a response the two wrappers below can pipe through, or `undefined` when they must leave it alone. A body an `afterResponse` hook already read, or locked with a reader, would otherwise fail with \"The ReadableStream is locked\" instead of the native \"Body is unusable\" error that names the actual mistake. A null body status cannot be given a replacement body at all, and there is nothing left to report once the body is gone.\n+const wrappableBody = (response: Response): ReadableStream<Uint8Array> | undefined => {\n+\tconst {body} = response;\n+\tif (!body || response.bodyUsed || body.locked || nullBodyStatuses.has(response.status)) {\n+\t\treturn undefined;\n+\t}\n+\n+\treturn body;\n+};\n+\n export const limitResponseSize = (response: Response, request: Request, maxResponseSize: number): Response => {\n-\t// A body a hook already read, or locked with a reader, cannot be piped through, and would otherwise fail with\n-\t// \"The ReadableStream is locked\" instead of the"
          },
          {
            "path": "test/retry.ts",
            "status": "modified",
            "additions": 85,
            "deletions": 0,
            "patch": "@@ -1146,6 +1146,34 @@ test('uses the retry limit set by a beforeRequest hook that returns a response',\n \tt.is(requestCount, 1);\n });\n \n+// The limit is read again when each attempt starts, and `beforeRetry` runs before that, so it can raise the limit.\n+test('allows beforeRetry hooks to raise the retry limit', async t => {\n+\tlet requestCount = 0;\n+\n+\tawait t.throwsAsync(\n+\t\tky('https://example.com', {\n+\t\t\tasync fetch() {\n+\t\t\t\trequestCount++;\n+\t\t\t\treturn new Response(null, {status: 500});\n+\t\t\t},\n+\t\t\tretry: {\n+\t\t\t\tlimit: 1,\n+\t\t\t\tdelay: () => 0,\n+\t\t\t},\n+\t\t\thooks: {\n+\t\t\t\tbeforeRetry: [({options}) => {\n+\t\t\t\t\toptions.retry.limit = 3;\n+\t\t\t\t}],\n+\t\t\t},\n+\t\t}).text(),\n+\t\t{\n+\t\t\tmessage: /status code 500/,\n+\t\t},\n+\t);\n+\n+\tt.is(requestCount, 4);\n+});\n+\n test('uses the normalized retry limit when cloning request bodies', async t => {\n \tlet requestCount = 0;\n \n@@ -4415,6 +4443,42 @@ for (const approval of [false, undefined]) {\n \ttest(`a late shouldRetry ${approval} decision preserves cancellation`, lateRetryDecision, approval, new Error('custom failure'));\n }\n \n+// A cancellation is part of the reque"
          },
          {
            "path": "test/stream.ts",
            "status": "modified",
            "additions": 21,
            "deletions": 0,
            "patch": "@@ -1612,3 +1612,24 @@ test('a non-Error throw from an upload progress callback is not retried either',\n \tt.is(getRequestCount(), 0);\n \tt.is(callbackCalls, 1);\n });\n+\n+// The response wrappers already skip a body a hook read, so the native error names the mistake. The upload wrapper did not, and failed with \"The ReadableStream is locked\" instead.\n+test('upload progress leaves a request body that a hook already read to the native error', async t => {\n+\tconst run = async (onUploadProgress?: () => void) => t.throwsAsync(ky.post('https://example.com', {\n+\t\tbody: 'x',\n+\t\tretry: 0,\n+\t\tonUploadProgress,\n+\t\tfetch: async input => new Response(await (input as Request).text()),\n+\t\thooks: {\n+\t\t\tbeforeRequest: [async ({request}) => {\n+\t\t\t\tawait request.text();\n+\t\t\t}],\n+\t\t},\n+\t}).text());\n+\n+\tconst withoutProgress = await run();\n+\tconst withProgress = await run(() => undefined);\n+\n+\tt.truthy(withoutProgress?.message);\n+\tt.is(withProgress?.message, withoutProgress?.message);\n+});"
          }
        ],
        "stats": {
          "additions": 158,
          "deletions": 32,
          "filesChanged": 8
        }
      },
      {
        "index": 1,
        "sha": "13c8da559c940c4abd9c741a56ea4603c25a0383",
        "shortSha": "13c8da5",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-09-29T09:06:51Z",
        "message": "Stop surfacing progress callback errors",
        "files": [
          {
            "path": "readme.md",
            "status": "modified",
            "additions": 5,
            "deletions": 3,
            "patch": "@@ -484,7 +484,7 @@ Default: `[]`\n \n This hook enables you to modify the options before they are used to construct the request. The hook function receives the mutable options object and can modify it in place. You could, for example, modify `searchParams`, `headers`, or `json` here. The `headers` option starts as a plain object with lowercase names, where a header removed with `undefined` keeps an `undefined` value.\n \n-Ky gives the hook its own copies of `headers`, `context`, `json`, `searchParams` and `retry`, so changing them in place only affects the current request. The `context` copy is deep, so when an instance has an `init` hook, nested `context` values are not shared across requests. The `body` option is not copied, so mutating a `FormData` or `URLSearchParams` body in place changes your own object and repeats on every request from the same instance. Assign a new instance instead, as shown in [Modifying FormData in hooks](#modifying-formdata-in-hooks). A value that a hook assigns is used as is, so assign a new object rather than one that you change later.\n+Ky gives the hook i"
          },
          {
            "path": "source/core/Ky.ts",
            "status": "modified",
            "additions": 11,
            "deletions": 44,
            "patch": "@@ -15,12 +15,7 @@ import type {\n } from '../types/options.js';\n import {type ResponsePromise} from '../types/ResponsePromise.js';\n import type {StandardSchemaV1} from '../types/standard-schema.js';\n-import {\n-\tgetProgressCallbackError,\n-\tlimitResponseSize,\n-\tstreamRequest,\n-\tstreamResponse,\n-} from '../utils/body.js';\n+import {limitResponseSize, streamRequest, streamResponse} from '../utils/body.js';\n import {\n \tcloneShallow,\n \tcloneDeep,\n@@ -170,8 +165,8 @@ function cloneInitHookOptions(options: Options): InitOptions {\n \t\t...options,\n \t\t// `headers` starts as a plain object with lowercase names in `init` hooks, so hooks can add headers in place even when none were provided.\n \t\theaders: mergeHeaderContainers({}, options.headers ?? {}),\n-\t\t// `context` starts as an object in `init` hooks, the same as in every other hook.\n-\t\tcontext: cloneDeep(options.context) ?? {},\n+\t\t// `context` starts as an object in `init` hooks, the same as in every other hook. The copy is shallow like the per-request copy, so nested values stay shared, for example a cache kept in `context`.\n+\t\tcontext: {...opt"
          },
          {
            "path": "source/types/hooks.ts",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -5,7 +5,7 @@ import type {InitOptions, NormalizedOptions} from './options.js';\n /**\n This hook enables you to modify the options before they are used to construct the request. The hook function receives the mutable options object and can modify it in place. You could, for example, modify `searchParams`, `headers`, or `json` here. The `headers` option starts as a plain object with lowercase names, where a header removed with `undefined` keeps an `undefined` value.\n \n-Ky gives the hook its own copies of `headers`, `context`, `json`, `searchParams` and `retry`, so changing them in place only affects the current request. The `context` copy is deep, so when an instance has an `init` hook, nested `context` values are not shared across requests. The `body` option is not copied, so mutating a `FormData` or `URLSearchParams` body in place changes your own object and repeats on every request from the same instance. Assign a new instance instead, as shown in [Modifying FormData in hooks](https://github.com/sindresorhus/ky#modifying-formdata-in-hooks). A value that a hook assigns is used as i"
          },
          {
            "path": "source/types/options.ts",
            "status": "modified",
            "additions": 4,
            "deletions": 2,
            "patch": "@@ -299,7 +299,7 @@ export type KyOptions = {\n \n \tResponses with no body at all are not streamed, so no progress events are emitted for them. That covers a [null body status](https://fetch.spec.whatwg.org/#null-body-status) such as `204`, and a `HEAD` response in runtimes that give it no body, such as browsers, Node.js and Deno. Bun gives a `HEAD` response an empty body, so it reports one final event with `transferredBytes: 0`. A response whose body an `afterResponse` hook already read, or locked with a reader, is passed through unchanged, so it reports no progress either.\n \n-\tWhen the callback throws, the error is reported by Ky's body method shortcuts. A response read directly with `response.text()` or `response.json()` may instead report the runtime's own stream error, such as Chromium's generic `TypeError`.\n+\tDo not throw from the callback. A throw fails the response stream, which the runtime reports in its own way: Node.js rejects the body read with your error, while Chromium reports a network failure, so Ky's body methods throw a `NetworkError` there. Pass a `signal` from an `A"
          },
          {
            "path": "source/utils/body.ts",
            "status": "modified",
            "additions": 5,
            "deletions": 39,
            "patch": "@@ -1,12 +1,9 @@\n-import type {Options, Progress} from '../types/options.js';\n+import type {Options} from '../types/options.js';\n import {responseTypes, usualFormBoundarySize} from '../core/constants.js';\n import {ResponseSizeError} from '../errors/ResponseSizeError.js';\n \n const encoder = new TextEncoder();\n const responseSizeErrors = new WeakMap<ReadableStream, () => ResponseSizeError | undefined>();\n-// Errors thrown by a progress callback, keyed by the stream the callback reports on.\n-// A throwing progress callback is a user error, but the runtime reports the resulting stream failure as a network error, so Ky needs the original error to surface it as-is.\n-const progressCallbackErrors = new WeakMap<ReadableStream, () => unknown>();\n // The `Response` constructor rejects a body for these statuses, but some browsers (for example, Chromium and WebKit) still expose a body stream on such responses, so they must not be wrapped. A runtime that exposes a non-empty body for one of them, such as WebKit for 205, is therefore left unlimited and without progress events.\n const nullBodyStatuse"
          },
          {
            "path": "test/browser.ts",
            "status": "modified",
            "additions": 0,
            "deletions": 61,
            "patch": "@@ -111,67 +111,6 @@ defaultBrowsersTest('maxResponseSize passes through a 204 response', async (t, p\n \tt.deepEqual(result, {status: 204, header: 'ky', text: ''});\n });\n \n-// A throwing progress callback is a user error. Chromium reports the failed response stream as a generic `TypeError`, so the callback error must survive that instead of becoming a `NetworkError` or a `TypeError`.\n-browserTest('a throwing download progress callback propagates its own error', [chromium, webkit], async (t, page) => {\n-\tserver.get('/', (_request, response) => {\n-\t\tresponse.end('body');\n-\t});\n-\n-\tawait page.goto(server.url);\n-\tawait addKyScriptToPage(page);\n-\n-\tconst result = await page.evaluate(async (url: string) => {\n-\t\ttry {\n-\t\t\tawait globalThis.ky(url, {\n-\t\t\t\tretry: 0,\n-\t\t\t\tonDownloadProgress() {\n-\t\t\t\t\tthrow new Error('download progress failed');\n-\t\t\t\t},\n-\t\t\t}).text();\n-\t\t\treturn {errorName: 'none', message: 'none'};\n-\t\t} catch (error) {\n-\t\t\treturn {errorName: (error as Error).name, message: (error as Error).message};\n-\t\t}\n-\t}, server.url);\n-\n-\tt.deepEqual(result, {errorName: 'Error', message: 'do"
          },
          {
            "path": "test/context.ts",
            "status": "modified",
            "additions": 11,
            "deletions": 11,
            "patch": "@@ -268,7 +268,8 @@ for (const withInitHook of [false, true]) {\n \t});\n }\n \n-test('init hook mutations to symbol-keyed context stay isolated between requests', async t => {\n+// The `init` hook copy is shallow, so it must still copy symbol keys, and replacing one only affects the current request.\n+test('init hook symbol-keyed context assignments stay isolated between requests', async t => {\n \tconst metadataKey = Symbol('metadata');\n \tconst metadata = {attempt: 0};\n \tconst context = {[metadataKey]: metadata};\n@@ -279,10 +280,8 @@ test('init hook mutations to symbol-keyed context stay isolated between requests\n \t\thooks: {\n \t\t\tinit: [options => {\n \t\t\t\tinitCalls++;\n-\t\t\t\tconst clonedMetadata = Reflect.get(options.context, metadataKey) as typeof metadata;\n-\t\t\t\tt.not(clonedMetadata, metadata);\n-\t\t\t\tt.deepEqual(clonedMetadata, {attempt: 0});\n-\t\t\t\tclonedMetadata.attempt++;\n+\t\t\t\tt.is(Reflect.get(options.context, metadataKey), metadata);\n+\t\t\t\tReflect.set(options.context, metadataKey, {attempt: 1});\n \t\t\t}],\n \t\t\tbeforeRequest: [({options}) => {\n \t\t\t\tbeforeRequestCalls++;\n@@ -299,12 +298,13 @@ test("
          },
          {
            "path": "test/hooks.ts",
            "status": "modified",
            "additions": 4,
            "deletions": 3,
            "patch": "@@ -6175,7 +6175,8 @@ test('init hook in-place context mutations do not leak across requests', async t\n \tt.deepEqual(seenRequestIdentifiers, [1, 2]);\n });\n \n-test('init hook nested context mutations do not leak across requests', async t => {\n+// `init` hooks get a shallow `context` copy like every other hook, so a nested value such as a cache stays shared, and adding an `init` hook does not change that.\n+test('init hook nested context values are shared across requests', async t => {\n \tconst seenCounts: number[] = [];\n \n \tconst api = ky.extend({\n@@ -6195,10 +6196,10 @@ test('init hook nested context mutations do not leak across requests', async t =\n \tawait api.get('https://example.com');\n \tawait api.get('https://example.com');\n \n-\tt.deepEqual(seenCounts, [0, 0]);\n+\tt.deepEqual(seenCounts, [0, 1]);\n });\n \n-test('init hook keeps a class-instance context value by reference across the deep clone', async t => {\n+test('init hook keeps a class-instance context value by reference', async t => {\n \tconst store = new Map<string, number>();\n \tlet sawSameStore = false;\n "
          }
        ],
        "stats": {
          "additions": 47,
          "deletions": 336,
          "filesChanged": 11
        }
      },
      {
        "index": 2,
        "sha": "7f0137dc42bbebc8652649a8139065c0dd4dff0b",
        "shortSha": "7f0137d",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-09-29T09:06:52Z",
        "message": "Report the sent request for a hook's response, and finish the cross-realm and `null` checks",
        "files": [
          {
            "path": "readme.md",
            "status": "modified",
            "additions": 4,
            "deletions": 4,
            "patch": "@@ -780,7 +780,7 @@ The function receives these arguments:\n   - `totalBytes` is the total number of bytes to be transferred. This is an estimate and may be 0 for an empty transfer or when the total size cannot be determined.\n - `chunk` is an instance of `Uint8Array` containing the data that was received. When an empty response body stream completes, the callback receives an empty chunk.\n \n-`content-length` is only used as the total for a response that is not content-coded, since it counts encoded bytes while the progress stream counts the bytes after decompression. A compressed response therefore reports `totalBytes: 0` until it completes, so the percentage cannot be calculated while downloading.\n+`content-length` is only used as the total for a response that is not content-coded, since it counts encoded bytes while the progress stream counts the bytes after decompression. A compressed response therefore reports `totalBytes: 0` until it completes, so the percentage cannot be calculated while downloading. For a cross-origin response in a browser, `content-encoding` is only visible whe"
          },
          {
            "path": "source/core/Ky.ts",
            "status": "modified",
            "additions": 7,
            "deletions": 6,
            "patch": "@@ -439,8 +439,8 @@ export class Ky {\n \t\t\tthrow new Error(prefixUrlRenamedErrorMessage);\n \t\t}\n \n-\t\t// An `init` hook assigns straight onto the options object, so these are checked here, after every merge and hook. The defaults below would otherwise quietly turn a `null` into `GET` or no prefix.\n-\t\tfor (const key of ['headers', 'method', 'prefix', 'baseUrl'] as const) {\n+\t\t// An `init` hook assigns straight onto the options object, so these are checked here, after every merge and hook. The defaults below would otherwise quietly turn a `null` into `GET`, no prefix, or the referrer of a `Request` input.\n+\t\tfor (const key of ['headers', 'method', 'prefix', 'baseUrl', 'referrer', 'referrerPolicy'] as const) {\n \t\t\tif (options[key] === null) {\n \t\t\t\tthrow new TypeError(`The \\`${key}\\` option must not be \\`null\\`. Use \\`undefined\\` to clear it.`);\n \t\t\t}\n@@ -637,8 +637,8 @@ export class Ky {\n \t\t\tthrow error;\n \t\t}\n \n-\t\t// Wrap non-Error throws to ensure consistent error handling\n-\t\tconst errorObject = error instanceof Error ? error : new NonError(error);\n+\t\t// Wrap non-Error throws to ensure co"
          },
          {
            "path": "source/core/constants.ts",
            "status": "modified",
            "additions": 3,
            "deletions": 3,
            "patch": "@@ -57,7 +57,7 @@ export const responseTypes = {\n // The maximum value of a 32bit int (see issue #117)\n export const maxSafeTimeout = 2_147_483_647;\n \n-// Size in bytes of a typical form boundary (e.g., '------WebKitFormBoundaryaxpyiPgbbPti10Rw'), used to help estimate upload size. Bun's boundary is 54 bytes, so there the estimate runs 14 bytes per part low, which is negligible next to any real upload, and the final event always reports the real total.\n+// Size in bytes of a typical form boundary (e.g., '------WebKitFormBoundaryaxpyiPgbbPti10Rw'), used to help estimate upload size. Bun's boundary is 54 bytes, so there the estimate runs 14 bytes low for each part and once more for the closing boundary. That is negligible next to a file, but for a body of many small fields `percent` can reach its ceiling before the upload ends. The final event always reports the real total.\n export const usualFormBoundarySize = 40;\n \n /**\n@@ -78,14 +78,14 @@ export type ForceRetryOptions = {\n \n \t**Note:** Custom delays bypass jitter and `backoffLimit`. This is intentional, as custom delays often come f"
          },
          {
            "path": "source/errors/ForceRetryError.ts",
            "status": "modified",
            "additions": 13,
            "deletions": 3,
            "patch": "@@ -1,4 +1,5 @@\n import type {ForceRetryOptions} from '../core/constants.js';\n+import {isError} from '../utils/is.js';\n import {KyError} from './KyError.js';\n import {NonError} from './NonError.js';\n \n@@ -14,17 +15,26 @@ export class ForceRetryError extends KyError {\n \tcustomRequest: Request | undefined;\n \n \tconstructor(options?: ForceRetryOptions) {\n+\t\t// `null` is not accepted anywhere in Ky, so it is reported rather than treated like no options.\n+\t\tif (options === null) {\n+\t\t\tthrow new TypeError('The `ky.retry()` options must be an object');\n+\t\t}\n+\n \t\t// The custom delay flows straight into `setTimeout`, so a negative or `NaN` value would be clamped to 1ms and silently collapse the backoff, the same failure mode validated away for `retry.delay`.\n-\t\tconst {delay} = options ?? {};\n+\t\tconst delay = options?.delay;\n \t\tif (delay !== undefined && (typeof delay !== 'number' || Number.isNaN(delay) || delay < 0)) {\n-\t\t\tthrow new TypeError('The `delay` option must be a non-negative number or `Infinity`');\n+\t\t\tthrow new TypeError('The `ky.retry()` `delay` option must be a non-negative number"
          },
          {
            "path": "source/types/ky.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -91,7 +91,7 @@ export type KyInstance = {\n \n \tIn contrast to `ky.create()`, `ky.extend()` inherits defaults from its parent.\n \n-\tYou can pass headers as a `Headers` instance or a plain object. Headers are normalized to a plain object with lowercase names when options are merged, so `init` hooks always see a plain object with lowercase keys. A header removed with `undefined` stays in that object with an `undefined` value.\n+\tYou can pass headers as a `Headers` instance or a plain object. Headers are normalized to a plain object with lowercase names when options are merged, so `init` hooks start with a plain object with lowercase keys. A header removed with `undefined` stays in that object with an `undefined` value.\n \n \tYou can remove a header with `.extend()` by passing the header with an `undefined` value. Passing `undefined` as a string removes the header only if it comes from a `Headers` instance.\n "
          },
          {
            "path": "source/types/options.ts",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -295,7 +295,7 @@ export type KyOptions = {\n \t@param progress - Object containing download progress information.\n \t@param chunk - Data that was received. When an empty response body stream completes, the callback receives an empty chunk.\n \n-\t`content-length` is only used as the total for a response that is not content-coded, since it counts encoded bytes while the progress stream counts the bytes after decompression. A compressed response therefore reports `totalBytes: 0` until it completes, which means the percentage cannot be calculated while downloading.\n+\t`content-length` is only used as the total for a response that is not content-coded, since it counts encoded bytes while the progress stream counts the bytes after decompression. A compressed response therefore reports `totalBytes: 0` until it completes, which means the percentage cannot be calculated while downloading. For a cross-origin response in a browser, `content-encoding` is only visible when the server lists it in `Access-Control-Expose-Headers`. Otherwise Ky cannot tell that the response is compressed, so it uses `co"
          },
          {
            "path": "source/utils/body.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -18,7 +18,7 @@ export const getBodySize = (body?: BodyInit | null): number => {\n \t}\n \n \tif (body instanceof FormData) {\n-\t\t// This is an approximation, as FormData size calculation is not straightforward. The boundary length is a stand-in for the runtime's own, and every other byte is counted so the estimate errs high (except slightly in Bun, see `usualFormBoundarySize`): an estimate below the real size makes `percent` reach its ceiling part way through the upload.\n+\t\t// This is an approximation, as FormData size calculation is not straightforward. The boundary length is a stand-in for the runtime's own, and every other byte is counted so the estimate errs high (except in Bun, see `usualFormBoundarySize`): an estimate below the real size makes `percent` reach its ceiling part way through the upload.\n \t\tlet size = 0;\n \n \t\tfor (const [key, value] of body) {"
          },
          {
            "path": "source/utils/merge.ts",
            "status": "modified",
            "additions": 21,
            "deletions": 10,
            "patch": "@@ -260,18 +260,22 @@ const resolveObjectMarkers = (value: Record<string, unknown>, resolveItem: (item\n // `json` and `context` are user data, which can be large, so they are not walked on every request.\n const userDataOptions = new Set(['json', 'context']);\n \n-// `replaceOption()` can wrap a value at any depth of a deep-merged option, but a wrapper is only unwrapped where a merge actually runs, so a wrapper on a key with no parent value kept its `{value}` envelope. This resolves the leftovers in one pass, copying only the branches that actually contained a wrapper so every other value keeps its identity. `seen` only holds the values on the current path, so a cyclic option cannot recurse forever while a value shared by two branches is still resolved in both.\n-const resolveReplaceMarkers = (value: unknown, seen: Set<Record<string, unknown> | unknown[]>): unknown => {\n-\tif (!isMergeable(value) || seen.has(value)) {\n+// `replaceOption()` can wrap a value at any depth of a deep-merged option, but a wrapper is only unwrapped where a merge actually runs, so a wrapper on a key with no paren"
          }
        ],
        "stats": {
          "additions": 201,
          "deletions": 38,
          "filesChanged": 11
        }
      },
      {
        "index": 3,
        "sha": "a5ed57b1898d5eba75f1b0ffc8752518a75e0f07",
        "shortSha": "a5ed57b",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-10-07T19:05:39Z",
        "message": "Refactor",
        "files": [
          {
            "path": "readme.md",
            "status": "modified",
            "additions": 9,
            "deletions": 7,
            "patch": "@@ -1015,18 +1015,20 @@ const extended = original.extend({\n \t},\n \thooks: {\n \t\tbeforeRequest: undefined,\n-\t\tafterResponse: [ () => console.log('after 2') ],\n+\t\tafterResponse: [\n+\t\t\t({request}) => {\n+\t\t\t\tconsole.log('after 2');\n+\t\t\t\tconsole.log(request.headers.has('rainbow'));\n+\t\t\t\tconsole.log(request.headers.has('unicorn'));\n+\t\t\t}\n+\t\t],\n \t}\n });\n \n-const response = await extended(url);\n+await extended(url);\n //=> after 1\n //=> after 2\n-\n-console.log(response.headers.has('rainbow'));\n //=> false\n-\n-console.log(response.headers.has('unicorn'));\n //=> true\n ```\n \n@@ -1177,7 +1179,7 @@ Type: `Request`\n \n Custom request to use for the retry.\n \n-This allows you to modify or completely replace the request during a forced retry. The custom request becomes the starting point for the retry - `beforeRetry` hooks can still further modify it if needed.\n+This allows you to modify or completely replace the request during a forced retry. The custom request becomes the starting point for the retry - `beforeRetry` hooks can still further modify it if needed. Anything other than a `Request` or `undefine"
          },
          {
            "path": "source/core/Ky.ts",
            "status": "modified",
            "additions": 391,
            "deletions": 532,
            "patch": "@@ -15,23 +15,29 @@ import type {\n } from '../types/options.js';\n import {type ResponsePromise} from '../types/ResponsePromise.js';\n import type {StandardSchemaV1} from '../types/standard-schema.js';\n-import {limitResponseSize, streamRequest, streamResponse} from '../utils/body.js';\n import {\n-\tcloneShallow,\n+\tcancelBody,\n+\tlimitResponseSize,\n+\tstreamRequest,\n+\tstreamResponse,\n+} from '../utils/body.js';\n+import {\n \tcloneDeep,\n+\tcloneSearchParameters,\n \tmergeHeaders,\n \tmergeHeaderContainers,\n \tmergeHooks,\n \tdeletedParametersSymbol,\n+\ttype MarkedSearchParameters,\n } from '../utils/merge.js';\n-import type {RetryOptions} from '../types/retry.js';\n import {normalizeRequestMethod, normalizeRetryMethod, normalizeRetryOptions} from '../utils/normalize.js';\n import timeout from '../utils/timeout.js';\n import delay from '../utils/delay.js';\n-import {type ObjectEntries} from '../utils/types.js';\n import {findUnknownOptions, hasSearchParameters} from '../utils/options.js';\n import isRawNetworkError from '../utils/is-network-error.js';\n-import {isError, isObject} from '../utils/is.js';\n+import {"
          },
          {
            "path": "source/core/constants.ts",
            "status": "modified",
            "additions": 6,
            "deletions": 1,
            "patch": "@@ -54,6 +54,11 @@ export const responseTypes = {\n \tbytes: '*/*',\n } as const;\n \n+// Only expose `.bytes()` when the environment implements it. Checked on each call, so a polyfill added after Ky is imported still counts.\n+export const getSupportedResponseTypes = (): Array<keyof typeof responseTypes> =>\n+\t(Object.keys(responseTypes) as Array<keyof typeof responseTypes>).filter(type =>\n+\t\ttype !== 'bytes' || typeof (globalThis.Response?.prototype as unknown as {bytes?: unknown})?.bytes === 'function');\n+\n // The maximum value of a 32bit int (see issue #117)\n export const maxSafeTimeout = 2_147_483_647;\n \n@@ -118,7 +123,7 @@ export type ForceRetryOptions = {\n \t/**\n \tCustom request to use for the retry.\n \n-\tThis allows you to modify or completely replace the request during a forced retry. The custom request becomes the starting point for the retry - `beforeRetry` hooks can still further modify it if needed.\n+\tThis allows you to modify or completely replace the request during a forced retry. The custom request becomes the starting point for the retry - `beforeRetry` hooks can still furthe"
          },
          {
            "path": "source/core/retry-timing.ts",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -168,6 +168,6 @@ export const calculateRetryTimingDelay = ({value, allowTimestamp}: RetryTimingHe\n \t\treturn undefined;\n \t}\n \n-\tconst delay = timestamp - Date.now();\n-\treturn Number.isFinite(delay) ? Math.max(0, delay) : undefined;\n+\t// `createTimestamp()` only returns valid dates, so the delay is always finite.\n+\treturn Math.max(0, timestamp - Date.now());\n };"
          },
          {
            "path": "source/errors/ForceRetryError.ts",
            "status": "modified",
            "additions": 8,
            "deletions": 5,
            "patch": "@@ -1,5 +1,5 @@\n import type {ForceRetryOptions} from '../core/constants.js';\n-import {isError} from '../utils/is.js';\n+import {isNonNegativeNumber, isRequest} from '../utils/is.js';\n import {KyError} from './KyError.js';\n import {NonError} from './NonError.js';\n \n@@ -22,19 +22,22 @@ export class ForceRetryError extends KyError {\n \n \t\t// The custom delay flows straight into `setTimeout`, so a negative or `NaN` value would be clamped to 1ms and silently collapse the backoff, the same failure mode validated away for `retry.delay`.\n \t\tconst delay = options?.delay;\n-\t\tif (delay !== undefined && (typeof delay !== 'number' || Number.isNaN(delay) || delay < 0)) {\n+\t\tif (delay !== undefined && !isNonNegativeNumber(delay)) {\n \t\t\tthrow new TypeError('The `ky.retry()` `delay` option must be a non-negative number or `Infinity`');\n \t\t}\n \n \t\tif (options?.code !== undefined && typeof options.code !== 'string') {\n \t\t\tthrow new TypeError('The `ky.retry()` `code` option must be a string');\n \t\t}\n \n+\t\t// The request is only read when it is truthy, so `null` would otherwise silently retry with the origin"
          },
          {
            "path": "source/errors/NonError.ts",
            "status": "modified",
            "additions": 9,
            "deletions": 0,
            "patch": "@@ -1,9 +1,18 @@\n+import {isError} from '../utils/is.js';\n+\n /**\n Wrapper for non-Error values that were thrown.\n \n In JavaScript, any value can be thrown (not just Error instances). This class wraps such values to ensure consistent error handling.\n */\n export class NonError extends Error {\n+\t/**\n+\tReturns the value as-is when it is an `Error`, including one from another realm, and otherwise wraps it in a `NonError`.\n+\t*/\n+\tstatic wrap(value: unknown): Error {\n+\t\treturn isError(value) ? value : new NonError(value);\n+\t}\n+\n \toverride name = 'NonError';\n \treadonly value: unknown;\n "
          },
          {
            "path": "source/index.ts",
            "status": "modified",
            "additions": 3,
            "deletions": 7,
            "patch": "@@ -3,7 +3,7 @@\n import {Ky} from './core/Ky.js';\n import {\n \trequestMethods,\n-\tresponseTypes,\n+\tgetSupportedResponseTypes,\n \tstop,\n \tretry,\n } from './core/constants.js';\n@@ -20,12 +20,8 @@ const createRequest = (input: Input, getOptions: () => Options): ResponsePromise\n \t} catch (error: unknown) {\n \t\t// eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors -- A hook can throw any value, and it must be preserved exactly.\n \t\tconst result = Promise.reject(error) as ResponsePromise;\n-\t\tfor (const type of Object.keys(responseTypes) as Array<keyof typeof responseTypes>) {\n-\t\t\t// Matches `Ky.create()`, which only exposes `.bytes()` when the environment implements it.\n-\t\t\tif (type === 'bytes' && typeof (globalThis.Response?.prototype as unknown as {bytes?: unknown})?.bytes !== 'function') {\n-\t\t\t\tcontinue;\n-\t\t\t}\n-\n+\t\t// Matches `Ky.create()`, which only exposes `.bytes()` when the environment implements it.\n+\t\tfor (const type of getSupportedResponseTypes()) {\n \t\t\t// Returning the same promise marks it as handled, so a body method call does not also report an unhandled rej"
          },
          {
            "path": "source/types/options.ts",
            "status": "modified",
            "additions": 12,
            "deletions": 7,
            "patch": "@@ -482,16 +482,21 @@ export interface Options extends KyOptions, RequestOptions { // eslint-disable-l\n \tconst extended = original.extend({\n \t\theaders: {\n \t\t\trainbow: undefined\n+\t\t},\n+\t\thooks: {\n+\t\t\tbeforeRequest: [\n+\t\t\t\t({request}) => {\n+\t\t\t\t\tconsole.log(request.headers.has('rainbow'));\n+\t\t\t\t\t//=> false\n+\n+\t\t\t\t\tconsole.log(request.headers.has('unicorn'));\n+\t\t\t\t\t//=> true\n+\t\t\t\t}\n+\t\t\t]\n \t\t}\n \t});\n \n-\tconst response = await extended(url);\n-\n-\tconsole.log(response.headers.has('rainbow'));\n-\t//=> false\n-\n-\tconsole.log(response.headers.has('unicorn'));\n-\t//=> true\n+\tawait extended(url);\n \t```\n \t*/\n \theaders?: KyHeadersInit | undefined;"
          }
        ],
        "stats": {
          "additions": 4769,
          "deletions": 659,
          "filesChanged": 33
        }
      },
      {
        "index": 4,
        "sha": "d93adf85d1a992eb3b0390200c7d19e37d16b890",
        "shortSha": "d93adf8",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-10-08T20:52:52Z",
        "message": "Run the browser tests and static checks once in CI",
        "body": "Fixes #886",
        "files": [
          {
            "path": ".github/workflows/main.yml",
            "status": "modified",
            "additions": 13,
            "deletions": 1,
            "patch": "@@ -19,6 +19,18 @@ jobs:\n         with:\n           node-version: ${{ matrix.node-version }}\n       - run: npm install\n+      - run: npx ava 'test/**' '!test/browser.ts'\n+  # The browser tests, linting, build, and type checks do not depend on the Node.js version, so they run only once.\n+  browser:\n+    name: Browsers and static checks\n+    runs-on: macos-latest\n+    steps:\n+      - uses: actions/checkout@v6\n+      - uses: actions/setup-node@v6\n+        with:\n+          node-version: latest\n+      - run: npm install\n       - name: Install Playwright Browsers\n         run: npx playwright install --with-deps\n-      - run: npm test\n+      # The file argument goes to `ava`, so it must stay the last command in the `test` script.\n+      - run: npm test -- test/browser.ts"
          }
        ],
        "stats": {
          "additions": 13,
          "deletions": 1,
          "filesChanged": 1
        }
      },
      {
        "index": 5,
        "sha": "d9ddb03b444cbb6c10601003ede9269f3885a665",
        "shortSha": "d9ddb03",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-10-08T21:26:23Z",
        "message": "Fix CI",
        "files": [
          {
            "path": "test-d/fetch-extensions.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -18,4 +18,4 @@ const withNext: Options = {next: {revalidate: 0}};\n \n expectTypeOf<Options['next']>().toEqualTypeOf<NextFetchRequestConfig | undefined>();\n \n-void withNext;\n+expectTypeOf(withNext).toEqualTypeOf<Options>();"
          },
          {
            "path": "test/request-construction.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 2,
            "patch": "@@ -322,11 +322,10 @@ test('a content-type from the headers option is kept for a FormData body on a Re\n \tt.is(requests[0]!.headers.get('content-type'), 'multipart/form-data; boundary=custom');\n });\n \n-// The `Request` constructor only normalizes the methods the Fetch standard lists, so a lowercase `query` on a `Request` input is still lowercase when Ky reads it.\n+// The `Request` constructor only normalizes the methods the Fetch standard lists. Runtimes from before `QUERY` was added keep a lowercase `query` on a `Request` input, so Ky must uppercase it.\n test('a standard method from a Request input is uppercased', async t => {\n \tconst {fetch, requests} = createRecordingFetch();\n \tconst input = new Request('https://example.com/', {method: 'query'});\n-\tt.is(input.method, 'query');\n \n \tawait ky(input, {fetch, retry: 0});\n "
          },
          {
            "path": "test/resilience.ts",
            "status": "modified",
            "additions": 6,
            "deletions": 2,
            "patch": "@@ -481,8 +481,12 @@ test('aborting during a hung retry aborts that attempt and does not retry again'\n \tconst controller = new AbortController();\n \n \tconst result = observe(client(transport)(url, {signal: controller.signal}));\n-\tawait delay(80);\n-\tt.is(transport.attempts, 2);\n+\t// Wait for the retry to start, since a busy machine can stretch the retry delay.\n+\twhile (transport.attempts < 2) {\n+\t\t// eslint-disable-next-line no-await-in-loop\n+\t\tawait delay(5);\n+\t}\n+\n \tcontroller.abort();\n \tawait delay(50);\n "
          },
          {
            "path": "test/retry.ts",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -4817,12 +4817,12 @@ test('a user abort during the retry delay throws the abort reason', async t => {\n // `beforeError` hooks run after an error is produced, so they are not bounded by `totalTimeout`.\n test('totalTimeout does not bound a beforeError hook', async t => {\n \tconst error = await t.throwsAsync(ky('https://example.com', {\n-\t\ttotalTimeout: 50,\n+\t\ttotalTimeout: 500,\n \t\ttimeout: false,\n \t\tretry: 0,\n \t\thooks: {\n \t\t\tbeforeError: [async ({error}) => {\n-\t\t\t\tawait delay(200);\n+\t\t\t\tawait delay(600);\n \t\t\t\treturn new Error(`rewritten: ${error.name}`);\n \t\t\t}],\n \t\t},"
          }
        ],
        "stats": {
          "additions": 10,
          "deletions": 7,
          "filesChanged": 4
        }
      },
      {
        "index": 6,
        "sha": "242c32728a4be7eacfa08bca1ae0b209444f83d1",
        "shortSha": "242c327",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-10-08T21:21:37Z",
        "message": "Let a `beforeRetry` hook change per-attempt options",
        "body": "Fixes #885",
        "files": [
          {
            "path": "readme.md",
            "status": "modified",
            "additions": 26,
            "deletions": 1,
            "patch": "@@ -574,6 +574,31 @@ If the request received a response, the error will be of type `HTTPError`. The `\n \n You can prevent Ky from retrying the request by throwing an error. Ky will not handle it in any way and the error will be propagated to the request initiator. The rest of the `beforeRetry` hooks will not be called in this case. Alternatively, you can return the [`ky.stop`](#kystop) symbol to do the same thing but without propagating an error (this has some limitations, see `ky.stop` docs for details).\n \n+**Changing options:**\n+\n+Return `{options: {...}}` to change `onUploadProgress`, `onDownloadProgress`, `timeout`, `fetch`, or `throwHttpErrors` for this retry and the ones after it. Omitted options keep their value, and `undefined` restores Ky's default, not the value from `ky.create()` or `ky.extend()`. Any other option, or an invalid value, throws an error. The remaining `beforeRetry` hooks still run and see the new progress callbacks in `options`. The `options` a hook receives never include `timeout`, `fetch`, or `throwHttpErrors`.\n+\n+For example, turn off upload progress after"
          },
          {
            "path": "source/core/Ky.ts",
            "status": "modified",
            "additions": 31,
            "deletions": 7,
            "patch": "@@ -50,6 +50,7 @@ import {\n \tresponseTypes,\n \tgetSupportedResponseTypes,\n \tstop,\n+\tbeforeRetryOptionKeys,\n \tisRetryMarker,\n \tsupportsAbortController,\n \tsupportsAbortSignal,\n@@ -213,6 +214,9 @@ const validateTimeoutOption = (value: unknown, name: 'timeout' | 'totalTimeout')\n \t}\n };\n \n+// Defaults only replace `undefined`, so a `null` reaches the validation and is reported instead of silently becoming the default.\n+const withAttemptDefaults = ({throwHttpErrors = true, timeout = 10_000, fetch = globalThis.fetch.bind(globalThis)}: Options) => ({throwHttpErrors, timeout, fetch});\n+\n // These callbacks are called directly, so a non-function value otherwise surfaces as a runtime error naming Ky's own internals rather than the option the caller set.\n const validateCallbackOptions = (options: Record<string, unknown>): void => {\n \tfor (const key of ['parseJson', 'stringifyJson', 'fetch', 'onDownloadProgress', 'onUploadProgress'] as const) {\n@@ -460,10 +464,7 @@ export class Ky {\n \t\t// Defaults only replace `undefined`, so a `null` reaches the validation below and is reported instead of silentl"
          },
          {
            "path": "source/core/constants.ts",
            "status": "modified",
            "additions": 3,
            "deletions": 0,
            "patch": "@@ -262,6 +262,9 @@ const response = await api.get('https://example.com/api');\n */\n export const retry = (options?: ForceRetryOptions) => new RetryMarker(options);\n \n+// Ky reads these again for every attempt, so a `beforeRetry` hook can change them without rebuilding the request.\n+export const beforeRetryOptionKeys = ['onUploadProgress', 'onDownloadProgress', 'timeout', 'fetch', 'throwHttpErrors'] as const;\n+\n export const kyOptionKeys: KyOptionsRegistry = {\n \tjson: true,\n \tparseJson: true,"
          },
          {
            "path": "source/index.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 0,
            "patch": "@@ -78,6 +78,7 @@ export type {\n \tBeforeRequestState,\n \tBeforeRetryHook,\n \tBeforeRetryState,\n+\tBeforeRetryUpdate,\n \tBeforeErrorHook,\n \tBeforeErrorState,\n \tAfterResponseHook,"
          },
          {
            "path": "source/types/hooks.ts",
            "status": "modified",
            "additions": 51,
            "deletions": 3,
            "patch": "@@ -1,6 +1,6 @@\n-import {type stop, type RetryMarker} from '../core/constants.js';\n+import {type stop, type RetryMarker, type beforeRetryOptionKeys} from '../core/constants.js';\n import type {KyRequest, KyResponse} from '../index.js';\n-import type {InitOptions, NormalizedOptions} from './options.js';\n+import type {InitOptions, NormalizedOptions, Options} from './options.js';\n \n /**\n This hook enables you to modify the options before they are used to construct the request. The hook function receives the mutable options object and can modify it in place. You could, for example, modify `searchParams`, `headers`, or `json` here. The `headers` option starts as a plain object with lowercase names, where a header removed with `undefined` keeps an `undefined` value.\n@@ -52,7 +52,29 @@ export type BeforeRetryState = {\n \tretryCount: number;\n };\n \n-export type BeforeRetryHook = (state: BeforeRetryState) => Request | Response | typeof stop | void | Promise<Request | Response | typeof stop | void>;\n+/**\n+The value a `beforeRetry` hook can return to change options for this retry and the ones after"
          },
          {
            "path": "source/types/options.ts",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -319,7 +319,7 @@ export type KyOptions = {\n \t/**\n \tUpload progress event handler.\n \n-\tNote: Requires [request stream support](https://caniuse.com/wf-fetch-request-streams) and, in Chromium-based browsers, an HTTP/2 or HTTP/3 connection (streaming uploads over HTTP/1.1 fail with a network error, even over plain HTTP). This handler is silently ignored in unsupported environments and for requests with `keepalive: true` or `mode: 'no-cors'`, since they cannot use streaming request bodies.\n+\tNote: Requires [request stream support](https://caniuse.com/wf-fetch-request-streams) and, in Chromium-based browsers, an HTTP/2 or HTTP/3 connection (streaming uploads over HTTP/1.1 fail with a network error, even over plain HTTP). This handler is silently ignored in unsupported environments and for requests with `keepalive: true` or `mode: 'no-cors'`, since they cannot use streaming request bodies. If an upload fails over HTTP/1.1 in Chromium, you can retry it without upload progress by returning `{options: {onUploadProgress: undefined}}` from a [`beforeRetry`](#hooksbeforeretry) hook.\n \n \t@param"
          },
          {
            "path": "test-d/hooks.ts",
            "status": "modified",
            "additions": 39,
            "deletions": 1,
            "patch": "@@ -1,5 +1,7 @@\n import {expectTypeOf} from 'expect-type';\n-import type {BeforeErrorHook, Hooks, InitHook} from 'ky';\n+import type {\n+\tBeforeErrorHook, BeforeRetryHook, BeforeRetryUpdate, Hooks, InitHook,\n+} from 'ky';\n \n const hookList = [() => undefined] as const;\n const beforeErrorHook: BeforeErrorHook = ({error}) => error;\n@@ -22,3 +24,39 @@ const initHook: InitHook = options => {\n };\n \n expectTypeOf(initHook).toEqualTypeOf<InitHook>();\n+\n+const retryOptionsHook: BeforeRetryHook = () => ({options: {onUploadProgress: undefined, timeout: false}});\n+const asyncRetryOptionsHook: BeforeRetryHook = async () => ({options: {throwHttpErrors: false}});\n+// `undefined` restores the default for every option, so it must be accepted with `exactOptionalPropertyTypes`.\n+const restoreDefaultsHook: BeforeRetryHook = () => ({\n+\toptions: {\n+\t\tonUploadProgress: undefined,\n+\t\tonDownloadProgress: undefined,\n+\t\ttimeout: undefined,\n+\t\tfetch: undefined,\n+\t\tthrowHttpErrors: undefined,\n+\t},\n+});\n+expectTypeOf(retryOptionsHook).toEqualTypeOf<BeforeRetryHook>();\n+expectTypeOf(asyncRetryOptionsHook).toEqualTyp"
          },
          {
            "path": "test/browser.ts",
            "status": "modified",
            "additions": 73,
            "deletions": 0,
            "patch": "@@ -830,3 +830,76 @@ defaultBrowsersTest('an unbound window.fetch works as the fetch option', async (\n \tt.deepEqual(results, ['rainbow', 'rainbow', 'rainbow', 'rainbow', 'recovered']);\n \tt.is(requestCount, 2);\n });\n+\n+browserTest('beforeRetry upload progress override allows HTTP/1.1 fallback', [chromium], async (t, page) => {\n+\tconst uploadServer = await createEsmTestServer({bodyParser: false});\n+\tt.teardown(uploadServer.close);\n+\tuploadServer.get('/', (_request, response) => {\n+\t\tresponse.end();\n+\t});\n+\tlet receivedRequests = 0;\n+\tuploadServer.put('/upload', async (request, response) => {\n+\t\treceivedRequests++;\n+\t\tconst body = await parseRawBody(request);\n+\t\tresponse.json({body, contentType: request.headers['content-type']});\n+\t});\n+\tawait page.goto(uploadServer.url);\n+\tawait addKyScriptToPage(page);\n+\n+\tconst results = await page.evaluate(async (url: string) => {\n+\t\tconst formData = new FormData();\n+\t\tformData.append('field', 'payload');\n+\t\tconst bodies = ['payload', new Blob(['payload']), formData, new URLSearchParams({field: 'payload'})];\n+\t\tconst results = [];\n+\t\tfor (const body"
          }
        ],
        "stats": {
          "additions": 543,
          "deletions": 13,
          "filesChanged": 9
        }
      },
      {
        "index": 7,
        "sha": "3541888878c4d303a8bc2ad61815f4e048f55a5d",
        "shortSha": "3541888",
        "author": "Sindre Sorhus",
        "authorHandle": "sindresorhus",
        "committedAtIso": "2026-10-09T06:29:22Z",
        "message": "2.2.0",
        "files": [
          {
            "path": "package.json",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -1,6 +1,6 @@\n {\n \t\"name\": \"ky\",\n-\t\"version\": \"2.1.0\",\n+\t\"version\": \"2.2.0\",\n \t\"description\": \"Tiny and elegant HTTP client based on the Fetch API\",\n \t\"license\": \"MIT\",\n \t\"repository\": \"sindresorhus/ky\","
          }
        ],
        "stats": {
          "additions": 1,
          "deletions": 1,
          "filesChanged": 1
        }
      }
    ]
  },
  {
    "formatVersion": "1.0",
    "header": {
      "tapeId": "gh-expressjs-express",
      "repoSlug": "expressjs/express",
      "repoUrl": "https://github.com/expressjs/express",
      "branch": "master",
      "recordedAtIso": "2026-11-27T12:54:50.169Z",
      "cassetteTitle": "expressjs/express",
      "subtitle": "Real GitHub Repo · 8 Commits (master)",
      "tapeGrade": "PRO-HI-FI",
      "accentStripe": "emerald",
      "isSimulatedLab": false
    },
    "frames": [
      {
        "index": 0,
        "sha": "cf6722bf89a86905281d9160b6482e08166b5ef0",
        "shortSha": "cf6722b",
        "author": "Ulises Gascón",
        "authorHandle": "UlisesGascon",
        "committedAtIso": "2026-10-09T12:47:46Z",
        "message": "5.3.0 (#7468)",
        "files": [
          {
            "path": "History.md",
            "status": "modified",
            "additions": 606,
            "deletions": 601,
            "patch": "@@ -1,11 +1,16 @@\n-# Unreleased Changes\n+5.3.0\n+=====\n \n ## 🐞 Bug fixes\n \n - Fixed HTTP header conflict between Content-Length and Transfer-Encoding in res.send - by [@YuryShkoda](https://github.com/YuryShkoda) in [#4893](https://github.com/expressjs/express/pull/4893)\n \n \n-    Fixed the behavior of `res.send()` to prevent conflicts between `Content-Length` and `Transfer-Encoding` HTTP headers in responses. The `Content-Length` header in `res.send()` is now only added when a `Transfer-Encoding` header is not present, complying with the HTTP specification that states both headers should not coexist in the same response\n+    Fixed the behavior of `res.send()` to prevent conflicts between `Content-Length` and `Transfer-Encoding` HTTP headers in responses. The `Content-Length` header in `res.send()` is now only added when a `Transfer-Encoding` header is not present, complying with the HTTP specification that states both headers should not coexist in the same response. ETag generation is unaffected by the presence of a `Transfer-Encoding` header - by [@cuishuang](https://github.com/cuish"
          },
          {
            "path": "package.json",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -1,7 +1,7 @@\n {\n   \"name\": \"express\",\n   \"description\": \"Fast, unopinionated, minimalist web framework\",\n-  \"version\": \"5.2.1\",\n+  \"version\": \"5.3.0\",\n   \"author\": \"TJ Holowaychuk <tj@vision-media.ca>\",\n   \"contributors\": [\n     \"Aaron Heckmann <aaron.heckmann+github@gmail.com>\","
          }
        ],
        "stats": {
          "additions": 607,
          "deletions": 602,
          "filesChanged": 2
        }
      },
      {
        "index": 1,
        "sha": "6d2df035a95f3d1002be3e29997b7a4bfe976b5f",
        "shortSha": "6d2df03",
        "author": "Noritaka Kobayashi",
        "authorHandle": "noritaka1166",
        "committedAtIso": "2026-10-09T15:54:30Z",
        "message": "build(deps-dev): bump supertest from 6.3.0 to 7.3.0 (#7494)",
        "body": "Signed-off-by: Noritaka Kobayashi <arukimedesu1166777@gmail.com>",
        "files": [
          {
            "path": "package.json",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -76,7 +76,7 @@\n     \"morgan\": \"1.12.1\",\n     \"nyc\": \"^17.1.0\",\n     \"pbkdf2-password\": \"1.2.1\",\n-    \"supertest\": \"^6.3.0\",\n+    \"supertest\": \"^7.3.0\",\n     \"vhost\": \"~3.0.2\"\n   },\n   \"engines\": {"
          },
          {
            "path": "test/acceptance/downloads.js",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -1,6 +1,7 @@\n \n var app = require('../../examples/downloads')\n   , request = require('supertest');\n+var utils = require('../support/utils');\n \n describe('downloads', function(){\n   describe('GET /', function(){\n@@ -39,8 +40,7 @@ describe('downloads', function(){\n \n   describe('GET /files/../index.js', function () {\n     it('should respond with 403', function (done) {\n-      request(app)\n-        .get('/files/../index.js')\n+      utils.getRawPath(request(app), '/files/../index.js')\n         .expect(403, done)\n     })\n   })"
          },
          {
            "path": "test/express.static.js",
            "status": "modified",
            "additions": 5,
            "deletions": 10,
            "patch": "@@ -81,8 +81,7 @@ describe('express.static()', function () {\n     })\n \n     it('should support ../', function (done) {\n-      request(this.app)\n-        .get('/users/../todo.txt')\n+      utils.getRawPath(request(this.app), '/users/../todo.txt')\n         .expect(200, '- groceries', done)\n     })\n \n@@ -269,8 +268,7 @@ describe('express.static()', function () {\n       })\n \n       it('should fall-through when traversing past root', function (done) {\n-        request(this.app)\n-          .get('/users/../../todo.txt')\n+        utils.getRawPath(request(this.app), '/users/../../todo.txt')\n           .expect(404, 'Not Found', done)\n       })\n \n@@ -344,8 +342,7 @@ describe('express.static()', function () {\n       })\n \n       it('should 403 when traversing past root', function (done) {\n-        request(this.app)\n-          .get('/users/../../todo.txt')\n+        utils.getRawPath(request(this.app), '/users/../../todo.txt')\n           .expect(403, /ForbiddenError/, done)\n       })\n \n@@ -578,14 +575,12 @@ describe('express.static()', function () {\n     })\n \n     it('should catch urlencoded ../', fu"
          },
          {
            "path": "test/support/utils.js",
            "status": "modified",
            "additions": 15,
            "deletions": 0,
            "patch": "@@ -17,6 +17,21 @@ exports.shouldHaveHeader = shouldHaveHeader\n exports.shouldNotHaveBody = shouldNotHaveBody\n exports.shouldNotHaveHeader = shouldNotHaveHeader;\n exports.shouldSkipQuery = shouldSkipQuery\n+exports.getRawPath = getRawPath\n+\n+/**\n+ * Send a GET request without URL dot-segment normalization.\n+ *\n+ * @param {object} agent SuperTest request factory\n+ * @param {string} path Request path\n+ * @returns {object} SuperTest request\n+ */\n+\n+function getRawPath (agent, path) {\n+  return agent.get(path).on('request', function (test) {\n+    test.req.path = path\n+  })\n+}\n \n /**\n  * Assert that a supertest response has a specific body."
          }
        ],
        "stats": {
          "additions": 23,
          "deletions": 13,
          "filesChanged": 4
        }
      },
      {
        "index": 2,
        "sha": "a419aa7350389a275ab45fde2e849ed1f02449ef",
        "shortSha": "a419aa7",
        "author": "krzysdz",
        "authorHandle": "krzysdz",
        "committedAtIso": "2026-10-09T16:24:38Z",
        "message": "Revert \"build(deps-dev): bump supertest from 6.3.0 to 7.3.0 (#7494)\" (#7518)",
        "body": "This reverts commit 6d2df035a95f3d1002be3e29997b7a4bfe976b5f.",
        "files": [
          {
            "path": "package.json",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -76,7 +76,7 @@\n     \"morgan\": \"1.12.1\",\n     \"nyc\": \"^17.1.0\",\n     \"pbkdf2-password\": \"1.2.1\",\n-    \"supertest\": \"^7.3.0\",\n+    \"supertest\": \"^6.3.0\",\n     \"vhost\": \"~3.0.2\"\n   },\n   \"engines\": {"
          },
          {
            "path": "test/acceptance/downloads.js",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -1,7 +1,6 @@\n \n var app = require('../../examples/downloads')\n   , request = require('supertest');\n-var utils = require('../support/utils');\n \n describe('downloads', function(){\n   describe('GET /', function(){\n@@ -40,7 +39,8 @@ describe('downloads', function(){\n \n   describe('GET /files/../index.js', function () {\n     it('should respond with 403', function (done) {\n-      utils.getRawPath(request(app), '/files/../index.js')\n+      request(app)\n+        .get('/files/../index.js')\n         .expect(403, done)\n     })\n   })"
          },
          {
            "path": "test/express.static.js",
            "status": "modified",
            "additions": 10,
            "deletions": 5,
            "patch": "@@ -81,7 +81,8 @@ describe('express.static()', function () {\n     })\n \n     it('should support ../', function (done) {\n-      utils.getRawPath(request(this.app), '/users/../todo.txt')\n+      request(this.app)\n+        .get('/users/../todo.txt')\n         .expect(200, '- groceries', done)\n     })\n \n@@ -268,7 +269,8 @@ describe('express.static()', function () {\n       })\n \n       it('should fall-through when traversing past root', function (done) {\n-        utils.getRawPath(request(this.app), '/users/../../todo.txt')\n+        request(this.app)\n+          .get('/users/../../todo.txt')\n           .expect(404, 'Not Found', done)\n       })\n \n@@ -342,7 +344,8 @@ describe('express.static()', function () {\n       })\n \n       it('should 403 when traversing past root', function (done) {\n-        utils.getRawPath(request(this.app), '/users/../../todo.txt')\n+        request(this.app)\n+          .get('/users/../../todo.txt')\n           .expect(403, /ForbiddenError/, done)\n       })\n \n@@ -575,12 +578,14 @@ describe('express.static()', function () {\n     })\n \n     it('should catch urlencoded ../', fu"
          },
          {
            "path": "test/support/utils.js",
            "status": "modified",
            "additions": 0,
            "deletions": 15,
            "patch": "@@ -17,21 +17,6 @@ exports.shouldHaveHeader = shouldHaveHeader\n exports.shouldNotHaveBody = shouldNotHaveBody\n exports.shouldNotHaveHeader = shouldNotHaveHeader;\n exports.shouldSkipQuery = shouldSkipQuery\n-exports.getRawPath = getRawPath\n-\n-/**\n- * Send a GET request without URL dot-segment normalization.\n- *\n- * @param {object} agent SuperTest request factory\n- * @param {string} path Request path\n- * @returns {object} SuperTest request\n- */\n-\n-function getRawPath (agent, path) {\n-  return agent.get(path).on('request', function (test) {\n-    test.req.path = path\n-  })\n-}\n \n /**\n  * Assert that a supertest response has a specific body."
          }
        ],
        "stats": {
          "additions": 13,
          "deletions": 23,
          "filesChanged": 4
        }
      },
      {
        "index": 3,
        "sha": "0dee2c52c7c873498f8ed7d8ee4ddd0a04d3ada8",
        "shortSha": "0dee2c5",
        "author": "Wasif",
        "authorHandle": "HyperionBurn",
        "committedAtIso": "2026-10-17T16:42:03Z",
        "message": "docs: correct crossed names in the emeritus triagers list (#7529)",
        "body": "The two entries between \\jonchurch\\ and \\mastermatt\\ have each other's names attached. \\lekanikotun\\ is listed as *Troy Goode*, which is the name of \\\troygoode\\ in the TC emeriti list above, and \\marsonya\\ is listed as *Lekan Ikotun*, which is \\lekanikotun\\'s name.\n\nThis matches how both accounts are rendered elsewhere in the project: PR #4239 added \\lekanikotun\\ as *Lekan Ikotun*, and the GitHub profile for \\marsonya\\ is *akhil marsonya*. Docs only.",
        "files": [
          {
            "path": "Readme.md",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -242,8 +242,8 @@ The original author of Express is [TJ Holowaychuk](https://github.com/tj)\n   * [gireeshpunathil](https://github.com/gireeshpunathil) - **Gireesh Punathil**\n   * [jake32321](https://github.com/jake32321) - **Jake Reed**\n   * [jonchurch](https://github.com/jonchurch) - **Jon Church**\n-  * [lekanikotun](https://github.com/lekanikotun) - **Troy Goode**\n-  * [marsonya](https://github.com/marsonya) - **Lekan Ikotun**\n+  * [lekanikotun](https://github.com/lekanikotun) - **Lekan Ikotun**\n+  * [marsonya](https://github.com/marsonya) - **akhil marsonya**\n   * [mastermatt](https://github.com/mastermatt) - **Matt R. Wilson**\n   * [maxakuru](https://github.com/maxakuru) - **Max Edell**\n   * [mlrawlings](https://github.com/mlrawlings) - **Michael Rawlings**"
          }
        ],
        "stats": {
          "additions": 2,
          "deletions": 2,
          "filesChanged": 1
        }
      },
      {
        "index": 4,
        "sha": "1c6f1b0fe4000977b9a7b4f34097e4d527dd9824",
        "shortSha": "1c6f1b0",
        "author": "Bhavya Dhiman",
        "authorHandle": "bhavya3024",
        "committedAtIso": "2026-10-23T21:21:08Z",
        "message": "test: expand coverage for request, response and view behavior (#7112)",
        "body": "* achieve 100% test coverage in expressjs\n\n* test: remove redirect deprecation coverage cases\n\n* test: enhance req.is() tests with additional cases\n\nSigned-off-by: Sebastian Beltran <bjohansebas@gmail.com>\n(cherry picked from commit 786fbf417a4096dd25562c3f307c1a84e98d7eae)\n\n* fix lint error\n\nSigned-off-by: Sebastian Beltran <bjohansebas@gmail.com>\n(cherry picked from commit a865e5402d6a88458e820d7b981e79a849942072)\n\n* test: replace sendFile guard mocks with integration cases\n\n* test: strengthen request, response and view coverage\n\nReplace duplicate view tests with rendering and engine cache regressions. Exercise real toJSON serialization and error handling without overriding JSON.stringify.\n\nVerify req.is() behavior for missing content types, bodyless requests and overlapping matches, and ensure app.listen() tests close the server before asserting the callback count.\n\n* test: fix engine cache assertions on Windows\n\nRemove the trailing newline from the EJS fixture and update the expected output so checkout line-ending conversion does not affect the engine cache tests.\n\n---------\n\nSigned-off-by: Sebastian Beltran <bjohansebas@gmail.com>\nCo-authored-by: Sebastian Beltran <bjohansebas@gmail.com>",
        "files": [
          {
            "path": "test/app.listen.js",
            "status": "modified",
            "additions": 18,
            "deletions": 0,
            "patch": "@@ -41,6 +41,24 @@ describe('app.listen()', function(){\n     const server = app.listen();\n     server.close(done);\n   });\n+\n+  it('should not invoke callback more than once', function (done) {\n+    var app = express()\n+    var count = 0\n+    var server = app.listen(0, function () {\n+      count++\n+    })\n+\n+    server.once('listening', function () {\n+      server.emit('error', new Error('boom'))\n+      server.close(function (err) {\n+        assert.ifError(err)\n+        assert.strictEqual(count, 1)\n+        done()\n+      })\n+    })\n+  })\n+\n   it('server.address() gives a { address, port, family } object', function (done) {\n     const app = express();\n     const server = app.listen(0, () => {"
          },
          {
            "path": "test/app.render.js",
            "status": "modified",
            "additions": 188,
            "deletions": 0,
            "patch": "@@ -1,6 +1,7 @@\n 'use strict'\n \n var assert = require('node:assert')\n+var ejs = require('ejs');\n var express = require('..');\n var path = require('node:path')\n var tmpl = require('./support/tmpl');\n@@ -32,6 +33,31 @@ describe('app', function(){\n       })\n     })\n \n+    it('should throw without a view engine or file extension', function(){\n+      var app = express();\n+\n+      assert.throws(function () {\n+        app.render('user', function () {\n+          assert.fail('render callback should not be called');\n+        });\n+      }, /No default engine was specified and no extension was provided\\./);\n+    })\n+\n+    it('should throw when the view engine module does not exist', function(){\n+      var app = express();\n+\n+      app.set('view engine', 'express-test-missing-engine');\n+\n+      assert.throws(function () {\n+        app.render('user', function () {\n+          assert.fail('render callback should not be called');\n+        });\n+      }, {\n+        code: 'MODULE_NOT_FOUND',\n+        message: /^Cannot find module 'express-test-missing-engine'(?:\\n|$)/\n+      });\n+    })\n+\n     it('shoul"
          },
          {
            "path": "test/fixtures/user.ejs",
            "status": "added",
            "additions": 1,
            "deletions": 0,
            "patch": "@@ -0,0 +1 @@\n+<p><%= user.name %></p>\n\\ No newline at end of file"
          },
          {
            "path": "test/req.is.js",
            "status": "modified",
            "additions": 139,
            "deletions": 9,
            "patch": "@@ -1,9 +1,24 @@\n 'use strict'\n \n+var assert = require('node:assert')\n var express = require('..')\n var request = require('supertest')\n+var after = require('after')\n \n describe('req.is()', function () {\n+  it('should return null when the request has no body, even if content-type matches', function (done) {\n+    var app = express()\n+\n+    app.use(function (req, res) {\n+      res.json(req.is('application/json'))\n+    })\n+\n+    request(app)\n+      .get('/')\n+      .type('application/json')\n+      .expect(200, 'null', done)\n+  })\n+\n   describe('when given a mime type', function () {\n     it('should return the type when matching', function (done) {\n       var app = express()\n@@ -27,10 +42,24 @@ describe('req.is()', function () {\n       })\n \n       request(app)\n-      .post('/')\n-      .type('application/json')\n-      .send('{}')\n-      .expect(200, 'false', done)\n+        .post('/')\n+        .type('application/json')\n+        .send('{}')\n+        .expect(200, 'false', done)\n+    })\n+\n+    it('should return false when none in list matches', function (done) {\n+      var app = express()\n+\n+ "
          },
          {
            "path": "test/res.append.js",
            "status": "modified",
            "additions": 16,
            "deletions": 0,
            "patch": "@@ -82,6 +82,22 @@ describe('res', function () {\n         .end(done)\n     })\n \n+    it('should append an array to an existing single value', function (done) {\n+      var app = express()\n+\n+      app.use(function (req, res) {\n+        res.set('Set-Cookie', 'foo=bar')\n+        res.append('Set-Cookie', ['fizz=buzz', 'pet=tobi'])\n+        res.end()\n+      })\n+\n+      request(app)\n+        .get('/')\n+        .expect(200)\n+        .expect(shouldHaveHeaderValues('Set-Cookie', ['foo=bar', 'fizz=buzz', 'pet=tobi']))\n+        .end(done)\n+    })\n+\n     it('should work together with res.cookie', function (done) {\n       var app = express()\n "
          },
          {
            "path": "test/res.jsonp.js",
            "status": "modified",
            "additions": 59,
            "deletions": 0,
            "patch": "@@ -217,6 +217,65 @@ describe('res', function(){\n       })\n     })\n \n+    describe('when given an object with toJSON', function () {\n+      it('should serialize the value returned by toJSON', function (done) {\n+        var app = express()\n+\n+        app.use(function (req, res) {\n+          res.jsonp({\n+            toJSON: function () {\n+              return 42\n+            }\n+          })\n+        })\n+\n+        request(app)\n+          .get('/?callback=cb')\n+          .expect('Content-Type', 'text/javascript; charset=utf-8')\n+          .expect(200, '/**/ typeof cb === \\'function\\' && cb(42);', done)\n+      })\n+\n+      it('should invoke callback with no arguments when toJSON returns undefined', function (done) {\n+        var app = express()\n+\n+        app.use(function (req, res) {\n+          res.jsonp({\n+            toJSON: function () {\n+              return undefined\n+            }\n+          })\n+        })\n+\n+        request(app)\n+          .get('/?callback=cb')\n+          .expect('Content-Type', 'text/javascript; charset=utf-8')\n+          .expect(200, '/**/ typeof cb === \\'functio"
          },
          {
            "path": "test/res.render.js",
            "status": "modified",
            "additions": 24,
            "deletions": 0,
            "patch": "@@ -64,6 +64,30 @@ describe('res', function(){\n       .expect(500, /No default engine was specified/, done);\n     })\n \n+    it('should forward errors for a missing view engine module', function(done){\n+      var app = express();\n+\n+      app.set('view engine', 'express-test-missing-engine');\n+\n+      app.use(function (req, res) {\n+        res.render('user');\n+      });\n+\n+      app.use(function (err, req, res, next) {\n+        res.status(500).json({\n+          code: err.code,\n+          message: err.message.split('\\n')[0]\n+        });\n+      });\n+\n+      request(app)\n+      .get('/')\n+      .expect(500, {\n+        code: 'MODULE_NOT_FOUND',\n+        message: \"Cannot find module 'express-test-missing-engine'\"\n+      }, done);\n+    })\n+\n     it('should expose app.locals', function(done){\n       var app = createApp();\n "
          },
          {
            "path": "test/res.sendFile.js",
            "status": "modified",
            "additions": 106,
            "deletions": 0,
            "patch": "@@ -183,6 +183,112 @@ describe('res', function(){\n       .expect(200, cb);\n     })\n \n+    it('should invoke the callback once on a socket error during transfer', function (done) {\n+      var app = express()\n+      var cb = after(2, done)\n+      var socketError = new Error('socket failed')\n+      socketError.code = 'EPIPE'\n+\n+      app.use(function (req, res) {\n+        res.once('pipe', function () {\n+          res.destroy(socketError)\n+        })\n+\n+        res.sendFile(path.resolve(fixtures, 'name.txt'), function (err) {\n+          assert.strictEqual(err, socketError)\n+          cb()\n+        })\n+      })\n+\n+      var server = app.listen()\n+      request(server).get('/').end(function (err) {\n+        assert.ok(err)\n+        server.close(cb)\n+      })\n+    })\n+\n+    ;['ECONNRESET', 'EPIPE'].forEach(function (code) {\n+      it('should invoke the callback once when ' + code + ' follows a directory error', function (done) {\n+        var app = express()\n+        var cb = after(2, done)\n+        var socketError = new Error('socket failed')\n+        socketError.code = code\n+\n+        app.u"
          }
        ],
        "stats": {
          "additions": 563,
          "deletions": 9,
          "filesChanged": 9
        }
      },
      {
        "index": 5,
        "sha": "bcc0551cb7a785b7772f77cb59ce55a2bc94975a",
        "shortSha": "bcc0551",
        "author": "dependabot[bot]",
        "authorHandle": "dependabot[bot]",
        "committedAtIso": "2026-11-02T06:25:45Z",
        "message": "build(deps-dev): bump hbs from 4.3.1 to 4.4.0 (#7580)",
        "body": "Bumps [hbs](https://github.com/pillarjs/hbs) from 4.3.1 to 4.4.0.\n- [Release notes](https://github.com/pillarjs/hbs/releases)\n- [Changelog](https://github.com/pillarjs/hbs/blob/master/HISTORY.md)\n- [Commits](https://github.com/pillarjs/hbs/compare/v4.3.1...v4.4.0)\n\n---\nupdated-dependencies:\n- dependency-name: hbs\n  dependency-version: 4.4.0\n  dependency-type: direct:development\n  update-type: version-update:semver-minor\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
        "files": [
          {
            "path": "package.json",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -69,7 +69,7 @@\n     \"ejs\": \"^3.1.10\",\n     \"eslint\": \"8.47.0\",\n     \"express-session\": \"^1.18.1\",\n-    \"hbs\": \"4.3.1\",\n+    \"hbs\": \"4.4.0\",\n     \"marked\": \"^15.0.3\",\n     \"method-override\": \"3.0.0\",\n     \"mocha\": \"^11.7.5\","
          }
        ],
        "stats": {
          "additions": 1,
          "deletions": 1,
          "filesChanged": 1
        }
      },
      {
        "index": 6,
        "sha": "6389ae5e397acf28dd66765fbcd9c487f7a61e17",
        "shortSha": "6389ae5",
        "author": "dependabot[bot]",
        "authorHandle": "dependabot[bot]",
        "committedAtIso": "2026-11-02T20:08:18Z",
        "message": "build(deps): bump the github-actions group with 7 updates (#7575)",
        "body": "Bumps the github-actions group with 7 updates:\n\n| Package | From | To |\n| --- | --- | --- |\n| [actions/setup-node](https://github.com/actions/setup-node) | `7.0.0` | `7.1.0` |\n| [actions/upload-artifact](https://github.com/actions/upload-artifact) | `7.0.1` | `7.0.2` |\n| [actions/download-artifact](https://github.com/actions/download-artifact) | `8.0.1` | `8.0.2` |\n| [github/codeql-action/init](https://github.com/github/codeql-action) | `4.38.2` | `4.39.1` |\n| [github/codeql-action/analyze](https://github.com/github/codeql-action) | `4.38.2` | `4.39.1` |\n| [ossf/scorecard-action](https://github.com/ossf/scorecard-action) | `2.4.4` | `2.5.0` |\n| [github/codeql-action/upload-sarif](https://github.com/github/codeql-action) | `4.38.2` | `4.39.1` |\n\n\nUpdates `actions/setup-node` from 7.0.0 to 7.1.0\n- [Release notes](https://github.com/actions/setup-node/releases)\n- [Commits](https://github.com/actions/setup-node/compare/820762786026740c76f36085b0efc47a31fe5020...949feb2413d6458794dcd2491c4babbbce0c15c1)\n\nUpdates `actions/upload-artifact` from 7.0.1 to 7.0.2\n- [Release notes](https://github.com/actions/upload-artifact/releases)\n- [Commits](https://github.com/actions/upload-artifact/compare/043fb46d1a93c77aae656e7c1c64a875d1fc6a0a...cf430e030ddbb5b0abf93d22962f4752f3646cd9)\n\nUpdates `actions/download-artifact` from 8.0.1 to 8.0.2\n- [Release notes](https://github.com/actions/download-artifact/releases)\n- [Commits](https://github.com/actions/download-artifact/compare/3e5f45b2cfb9172054b4087a40e8e0b5a5461e7c...9000827ccba6bdab643e8b6fd33ac0654aef8333)\n\nUpdates `github/codeql-action/init` from 4.38.2 to 4.39.1\n- [Release notes](https://github.com/github/codeql-action/releases)\n- [Changelog](https://github.com/github/codeql-action/blob/main/CHANGELOG.md)\n- [Commits](https://github.com/github/codeql-action/compare/2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2...9b3254085494b55a0f7c4c2b3d2d52cc712ce370)\n\nUpdates `github/codeql-action/analyze` from 4.38.2 to 4.39.1\n- [Release notes](https://github.com/github/codeql-action/releases)\n- [Changelog](https://github.com/github/codeql-action/blob/main/CHANGELOG.md)\n- [Commits](https://github.com/github/codeql-action/compare/2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2...9b3254085494b55a0f7c4c2b3d2d52cc712ce370)\n\nUpdates `ossf/scorecard-action` from 2.4.4 to 2.5.0\n- [Release notes](https://github.com/ossf/scorecard-action/releases)\n- [Changelog](https://github.com/ossf/scorecard-action/blob/main/RELEASE.md)\n- [Commits](https://github.com/ossf/scorecard-action/compare/2d1146689b8cda280b9bc96326124645441f03bc...fa7117db83c52d787ae5a89f350999701505d78e)\n\nUpdates `github/codeql-action/upload-sarif` from 4.38.2 to 4.39.1\n- [Release notes](https://github.com/github/codeql-action/releases)\n- [Changelog](https://github.com/github/codeql-action/blob/main/CHANGELOG.md)\n- [Commits](https://github.com/github/codeql-action/compare/2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2...9b3254085494b55a0f7c4c2b3d2d52cc712ce370)\n\n---\nupdated-dependencies:\n- dependency-name: actions/setup-node\n  dependency-version: 7.1.0\n  dependency-type: direct:production\n  update-type: version-update:semver-minor\n  dependency-group: github-actions\n- dependency-name: actions/upload-artifact\n  dependency-version: 7.0.2\n  dependency-type: direct:production\n  update-type: version-update:semver-patch\n  dependency-group: github-actions\n- dependency-name: actions/download-artifact\n  dependency-version: 8.0.2\n  dependency-type: direct:production\n  update-type: version-update:semver-patch\n  dependency-group: github-actions\n- dependency-name: github/codeql-action/init\n  dependency-version: 4.39.1\n  dependency-type: direct:production\n  update-type: version-update:semver-minor\n  dependency-group: github-actions\n- dependency-name: github/codeql-action/analyze\n  dependency-version: 4.39.1\n  dependency-type: direct:production\n  update-type: version-update:semver-minor\n  dependency-group: github-actions\n- dependency-name: ossf/scorecard-action\n  dependency-version: 2.5.0\n  dependency-type: direct:production\n  update-type: version-update:semver-minor\n  dependency-group: github-actions\n- dependency-name: github/codeql-action/upload-sarif\n  dependency-version: 4.39.1\n  dependency-type: direct:production\n  update-type: version-update:semver-minor\n  dependency-group: github-actions\n...\n\nSigned-off-by: dependabot[bot] <support@github.com>\nCo-authored-by: dependabot[bot] <49699333+dependabot[bot]@users.noreply.github.com>",
        "files": [
          {
            "path": ".github/workflows/ci.yml",
            "status": "modified",
            "additions": 4,
            "deletions": 4,
            "patch": "@@ -31,7 +31,7 @@ jobs:\n         with:\n           persist-credentials: false\n       - name: Setup Node.js\n-        uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0\n+        uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0\n         with:\n           node-version: 'lts/*'\n \n@@ -58,7 +58,7 @@ jobs:\n           persist-credentials: false\n \n       - name: Setup Node.js ${{ matrix.node-version }}\n-        uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0\n+        uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0\n         with:\n           node-version: ${{ matrix.node-version }}\n \n@@ -80,7 +80,7 @@ jobs:\n         run: npm run test-ci\n \n       - name: Upload code coverage\n-        uses: actions/upload-artifact@043fb46d1a93c77aae656e7c1c64a875d1fc6a0a # v7.0.1\n+        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n         with:\n           name: coverage-node-${{ matrix.node-version }}-${{ matrix.os }}\n           path: ./coverage/lcov.info\n@@ -102,7 +102,7 @@ j"
          },
          {
            "path": ".github/workflows/codeql.yml",
            "status": "modified",
            "additions": 2,
            "deletions": 2,
            "patch": "@@ -45,7 +45,7 @@ jobs:\n \n       # Initializes the CodeQL tools for scanning.\n       - name: Initialize CodeQL\n-        uses: github/codeql-action/init@2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2 # v4.38.2\n+        uses: github/codeql-action/init@9b3254085494b55a0f7c4c2b3d2d52cc712ce370 # v4.39.1\n         with:\n           languages: ${{ matrix.language }}\n           config: |\n@@ -71,4 +71,4 @@ jobs:\n       #   ./location_of_script_within_repo/buildscript.sh\n \n       - name: Perform CodeQL Analysis\n-        uses: github/codeql-action/analyze@2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2 # v4.38.2\n+        uses: github/codeql-action/analyze@9b3254085494b55a0f7c4c2b3d2d52cc712ce370 # v4.39.1"
          },
          {
            "path": ".github/workflows/legacy.yml",
            "status": "modified",
            "additions": 3,
            "deletions": 3,
            "patch": "@@ -42,7 +42,7 @@ jobs:\n           persist-credentials: false\n \n       - name: Setup Node.js ${{ matrix.node-version }}\n-        uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0\n+        uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0\n         with:\n           node-version: ${{ matrix.node-version }}\n \n@@ -64,7 +64,7 @@ jobs:\n         run: npm run test-ci\n \n       - name: Upload code coverage\n-        uses: actions/upload-artifact@043fb46d1a93c77aae656e7c1c64a875d1fc6a0a # v7.0.1\n+        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n         with:\n           name: coverage-node-${{ matrix.node-version }}-${{ matrix.os }}\n           path: ./coverage/lcov.info\n@@ -86,7 +86,7 @@ jobs:\n         run: sudo apt-get -y install lcov\n \n       - name: Collect coverage reports\n-        uses: actions/download-artifact@3e5f45b2cfb9172054b4087a40e8e0b5a5461e7c # v8.0.1\n+        uses: actions/download-artifact@9000827ccba6bdab643e8b6fd33ac0654aef8333 # v8.0.2\n         with:\n           path: ./coverage\n           "
          },
          {
            "path": ".github/workflows/npm-publish.yml",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -25,7 +25,7 @@ jobs:\n           persist-credentials: false\n \n       - name: Setup Node.js\n-        uses: actions/setup-node@820762786026740c76f36085b0efc47a31fe5020 # v7.0.0\n+        uses: actions/setup-node@949feb2413d6458794dcd2491c4babbbce0c15c1 # v7.1.0\n         with:\n           node-version: \"lts/*\"\n           registry-url: \"https://registry.npmjs.org\""
          },
          {
            "path": ".github/workflows/scorecard.yml",
            "status": "modified",
            "additions": 3,
            "deletions": 3,
            "patch": "@@ -37,7 +37,7 @@ jobs:\n           persist-credentials: false\n \n       - name: \"Run analysis\"\n-        uses: ossf/scorecard-action@2d1146689b8cda280b9bc96326124645441f03bc # v2.4.4\n+        uses: ossf/scorecard-action@fa7117db83c52d787ae5a89f350999701505d78e # v2.5.0\n         with:\n           results_file: results.sarif\n           results_format: sarif\n@@ -59,14 +59,14 @@ jobs:\n       # Upload the results as artifacts (optional). Commenting out will disable uploads of run results in SARIF\n       # format to the repository Actions tab.\n       - name: \"Upload artifact\"\n-        uses: actions/upload-artifact@043fb46d1a93c77aae656e7c1c64a875d1fc6a0a # v7.0.1\n+        uses: actions/upload-artifact@cf430e030ddbb5b0abf93d22962f4752f3646cd9 # v7.0.2\n         with:\n           name: SARIF file\n           path: results.sarif\n           retention-days: 5\n \n       # Upload the results to GitHub's code scanning dashboard.\n       - name: \"Upload to code-scanning\"\n-        uses: github/codeql-action/upload-sarif@2892aa5e19bbd11bc0cff5427e3b750a04d9e3c2 # v4.38.2\n+        uses: github/codeql-action/u"
          }
        ],
        "stats": {
          "additions": 13,
          "deletions": 13,
          "filesChanged": 5
        }
      },
      {
        "index": 7,
        "sha": "43fca52d28a422c8be48fd489cbd4f2d6152bab6",
        "shortSha": "43fca52",
        "author": "Lazizbek Ergashev",
        "authorHandle": "lazerg",
        "committedAtIso": "2026-11-02T20:15:26Z",
        "message": "deps: body-parser@^2.4.0 (#7563)",
        "files": [
          {
            "path": "package.json",
            "status": "modified",
            "additions": 1,
            "deletions": 1,
            "patch": "@@ -33,7 +33,7 @@\n   ],\n   \"dependencies\": {\n     \"accepts\": \"^2.0.0\",\n-    \"body-parser\": \"^2.3.0\",\n+    \"body-parser\": \"^2.4.0\",\n     \"content-disposition\": \"^2.0.1\",\n     \"content-type\": \"^2.0.0\",\n     \"cookie\": \"^0.7.1\","
          }
        ],
        "stats": {
          "additions": 1,
          "deletions": 1,
          "filesChanged": 1
        }
      }
    ]
  }
];

export const PRESET_GIT_TAPES: GitVHSTape[] = JSON.parse(
  JSON.stringify(RAW_PRESETS).replace(/__DEMO_STRIPE_KEY__/g, DEMO_STRIPE_SECRET)
) as GitVHSTape[];
