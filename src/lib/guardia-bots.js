// Guardia de bots de FUNGIRAK (política del estudio, 02/12/2026). Fuente única: continuacion/guardia-bots/guardia.js
// (se copia a cada app con sincronizar.mjs: no editar la copia).
// - Bloquea (403) a los bots que juntan contenido para ENTRENAR IA y, en las páginas, a los scrapers anónimos.
// - Avisa al correo central (que manda un mail al estudio como mucho una vez por bot y app por día).
// - Nunca toca a Google, Bing, Vercel, Amazon, Apple, redes sociales ni a los buscadores de IA que citan y mandan gente
//   (ChatGPT-User, OAI-SearchBot, PerplexityBot, Claude-User, Claude-SearchBot…): pasan sin enterarse.
import { NextResponse } from "next/server";

// Entrenamiento de IA: se llevan el contenido y no mandan a nadie.
const ENTRENAMIENTO = /\b(GPTBot|CCBot|Bytespider|ClaudeBot|anthropic-ai|Claude-Web|cohere-ai|cohere-training-data-crawler|meta-externalagent|FacebookBot|Diffbot|ImagesiftBot|Omgilibot|omgili|Timpibot|AI2Bot|Ai2Bot-Dolma|PanguBot|Kangaroo Bot|img2dataset|Webzio-Extended|iaskspider|VelenPublicWebCrawler|Brightbot|magpie-crawler|SemrushBot-OCOB|DeepSeekBot|QualifiedBot|Crawlspace|Scrapy)\b/i;
// Scrapers anónimos: librerías de descarga masiva sin identificarse (solo se frenan en páginas, nunca en /api, para no romper webhooks).
const ANONIMO = /^(python-requests|python-urllib|aiohttp|httpx|Go-http-client|libwww-perl|Java\/|Apache-HttpClient|Wget|colly|node-superagent|PycURL)/i;
// Por las dudas, aunque matcheen algo de arriba: proveedores y buscadores que pasan siempre.
const AMIGOS = /(Googlebot|Google-InspectionTool|GoogleOther|AdsBot-Google|Mediapartners-Google|APIs-Google|FeedFetcher-Google|bingbot|BingPreview|msnbot|DuckDuckBot|Applebot|Amazonbot|vercel|Vercel|facebookexternalhit|Twitterbot|LinkedInBot|WhatsApp|TelegramBot|Slackbot|Discordbot|ChatGPT-User|OAI-SearchBot|PerplexityBot|Perplexity-User|Claude-User|Claude-SearchBot|YandexBot)/;
const ULTIMO = new Map();

export function guardia(req, ev = undefined, app = undefined) {
  const ua = req.headers.get("user-agent") || "";
  const ruta = req.nextUrl.pathname;
  if (AMIGOS.test(ua) || ruta === "/robots.txt") return null;
  let bot = null, tipo = "entrenamiento";
  const m = ua.match(ENTRENAMIENTO);
  if (m) bot = m[1];
  else if (!ruta.startsWith("/api/") && (req.method === "GET" || req.method === "HEAD")) {
    const a = ua.match(ANONIMO);
    if (a || !ua.trim()) { bot = a ? a[1].replace(/\/$/, "") : "sin nombre"; tipo = "scraper"; }
  }
  if (!bot) return null;
  // aviso al correo central, sin frenar la respuesta y como mucho uno por bot cada 10 minutos en cada servidor
  const k = `${tipo}:${bot}`;
  if (Date.now() - (ULTIMO.get(k) || 0) > 600e3 && process.env.FUNGIRAK_ADMIN_KEY) {
    ULTIMO.set(k, Date.now());
    const p = fetch("https://correo.fungirak.com/api/bots", { method: "POST", headers: { "content-type": "application/json", "x-admin-key": process.env.FUNGIRAK_ADMIN_KEY }, body: JSON.stringify({ app: app || req.nextUrl.hostname, bot, tipo, ruta, ua: ua.slice(0, 300) }), signal: AbortSignal.timeout(4000) }).catch(() => null);
    try { ev?.waitUntil?.(p); } catch {}
  }
  return new NextResponse("Acceso denegado: este sitio no permite descargar su contenido para entrenar IA ni de forma automatizada.\nAccess denied: no AI training or automated scraping.", { status: 403, headers: { "content-type": "text/plain; charset=utf-8", "cache-control": "no-store", "x-robots-tag": "noai, noimageai" } });
}

