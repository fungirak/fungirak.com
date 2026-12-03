import { guardia } from "@/lib/guardia-bots";
// Guardia de bots del estudio: frena a los que juntan contenido para entrenar IA y a los scrapers anónimos (ver lib/guardia-bots).
export function proxy(req, ev) {
  return guardia(req, ev) || undefined;
}

export const config = { matcher: "/((?!_next/static|_next/image|favicon|.*\\.(?:png|jpe?g|gif|webp|avif|svg|ico|css|js|map|woff2?|ttf|otf|mp3|mp4|webm|txt|xml|webmanifest)$).*)" };
