// The visit count on the home page: one number in Redis, nothing about who visited.
// Connecting a Redis store to the project in Vercel sets the two variables below.
// Until then there is no count, and the page shows none.

import { userAgent, type NextRequest } from "next/server";

const url = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const token = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;

// `npm run dev` counts in memory, so the counter can be seen without a store.
const memory = globalThis as { visits?: number };

async function run(command: "INCR" | "GET") {
  if (!url || !token) {
    if (process.env.NODE_ENV === "production") return null;
    return (memory.visits = (memory.visits ?? 0) + (command === "INCR" ? 1 : 0));
  }
  try {
    const r = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}` },
      body: JSON.stringify([command, "visits"]),
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    });
    const n = r.ok ? Number((await r.json()).result ?? 0) : NaN;
    return Number.isSafeInteger(n) ? n : null;
  } catch {
    return null;
  }
}

const reply = async (command: "INCR" | "GET") => Response.json({ visits: await run(command) }, { headers: { "Cache-Control": "no-store" } });

export const GET = () => reply("GET");

/** Adds one. Crawlers, other sites and preview deployments can only read. */
export function POST(request: NextRequest) {
  const from = request.headers.get("sec-fetch-site");
  const counts = !userAgent(request).isBot && (!from || from === "same-origin") && process.env.VERCEL_ENV !== "preview";
  return reply(counts ? "INCR" : "GET");
}
