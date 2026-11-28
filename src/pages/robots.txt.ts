import type { APIRoute } from 'astro';
import { site } from '../lib/site.ts';

// Search engines and AI assistants are allowed on purpose: being readable is how a local business gets found and cited.
// To keep a specific AI crawler out, add for example: "User-agent: GPTBot\nDisallow: /".
export const GET: APIRoute = () =>
  new Response(`User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap-index.xml\n`, {
    headers: { 'Content-Type': 'text/plain; charset=utf-8' },
  });
