"use client";
// La entrada a fungirak.com: «la tele que se prende». Pantalla apagada con la lucecita de standby → al tocarla (o sola, si el
// navegador deja sonar o pasan unos segundos) se enciende como un tubo viejo, una línea de escáner baja y va escribiendo lo que el
// navegador sabe del visitante (o de su cuenta FUNGIRAK, si entró), y el sitio aparece con un fundido.
// Todo se calcula en el aparato y se olvida: nada se guarda ni se manda (solo se cuenta la visita en este navegador).
// Una vez por sesión. Se puede saltear. Con «menos animaciones» es solo un fundido corto y sin sonido.
// Sonidos: generados con Web Audio (sin archivos): estática bajita y un toque de avistamiento, nada de melodía. Los navegadores no dejan sonar nada hasta que la persona toca algo: por eso el
// primer toque es «prender la tele».
import { useEffect, useRef, useState } from "react";
import { useFk } from "@/lib/fk-cliente";
import { SELLOS, leerSellos } from "@/lib/pasaporte";

const CLAVE = "fgk-intro";
const MUTE = "fgk-intro-mudo";

// ── Lo que sabe el navegador ──
const PROVINCIAS_TZ = { Cordoba: "Córdoba", Salta: "Salta", Jujuy: "Jujuy", Tucuman: "Tucumán", Catamarca: "Catamarca", La_Rioja: "La Rioja", San_Juan: "San Juan", Mendoza: "Mendoza", San_Luis: "San Luis", Rio_Gallegos: "Santa Cruz", Ushuaia: "Tierra del Fuego" };
function lugar() {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || "";
    // Argentina: «America/Argentina/Cordoba» y también los nombres viejos («America/Buenos_Aires», «America/Cordoba»…)
    const ar = tz.match(/^America\/(?:Argentina\/)?(Buenos_Aires|Cordoba|Salta|Jujuy|Tucuman|Catamarca|La_Rioja|San_Juan|Mendoza|San_Luis|Rio_Gallegos|Ushuaia|Rosario)$/);
    if (ar) { const p = PROVINCIAS_TZ[ar[1]]; return p ? `Argentina · ${p}` : "Argentina"; }
    const ciudad = tz.split("/").pop()?.replace(/_/g, " ");
    return ciudad ? `${ciudad} · bienvenido/a de lejos` : "";
  } catch { return ""; }
}
function aparato() {
  const ua = navigator.userAgent;
  const so = /iPhone|iPad/.test(ua) ? "iPhone" : /Android/.test(ua) ? "Android" : /Windows/.test(ua) ? "Windows" : /Mac OS X/.test(ua) ? "Mac" : /Linux/.test(ua) ? "Linux" : "tu aparato";
  const nav = /Edg\//.test(ua) ? "Edge" : /OPR\//.test(ua) ? "Opera" : /Firefox\//.test(ua) ? "Firefox" : /Chrome\//.test(ua) ? "Chrome" : /Safari\//.test(ua) ? "Safari" : "";
  const celu = matchMedia("(pointer: coarse)").matches && innerWidth < 820;
  return `${celu ? "📱" : "💻"} ${so}${nav ? ` · ${nav}` : ""} · ${innerWidth}×${innerHeight}`;
}
function saludo(h) { return h < 6 ? "Buenas noches, trasnochador/a" : h < 13 ? "Buen día" : h < 20 ? "Buenas tardes" : "Buenas noches"; }
function origen() {
  try {
    const r = document.referrer ? new URL(document.referrer).hostname : "";
    if (!r || r === location.hostname) return "Escribiste la dirección a mano";
    const n = /instagram/.test(r) ? "Instagram" : /google/.test(r) ? "Google" : /facebook|fb\./.test(r) ? "Facebook" : /whatsapp/.test(r) ? "WhatsApp" : /linkedin/.test(r) ? "LinkedIn" : /fungirak\.com$/.test(r) ? "otra app de FUNGIRAK" : r.replace(/^www\./, "");
    return `Llegaste desde ${n}`;
  } catch { return ""; }
}
const hace = (ms) => { const d = Math.round(ms / 86400000); return d <= 0 ? "hoy" : d === 1 ? "ayer" : `hace ${d} días`; };

// ── Sonido (Web Audio, sin archivos) ──
function crearAudio() {
  try { const C = window.AudioContext || window.webkitAudioContext; return C ? new C() : null; } catch { return null; }
}
// Sin melodía (pedido 01/12/2026): la «lluvia» de la tele sin señal, bajita y continua, y al final un toque grave y lejano,
// tipo avistamiento. Todo muy suave: es ambiente, no música.
function sonidos(ac) {
  const ahora = () => ac.currentTime;
  let lluvia = null;
  const ruidoBuffer = (seg) => {
    const b = ac.createBuffer(1, Math.floor(ac.sampleRate * seg), ac.sampleRate), d = b.getChannelData(0);
    for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    return b;
  };
  /** estática continua: ruido blanco con un pasabanda ancho (sin los agudos que lastiman) */
  const prenderLluvia = (vol) => {
    if (lluvia) return;
    const s = ac.createBufferSource(), g = ac.createGain(), alto = ac.createBiquadFilter(), bajo = ac.createBiquadFilter(), t = ahora();
    s.buffer = ruidoBuffer(2); s.loop = true;
    alto.type = "highpass"; alto.frequency.value = 300; bajo.type = "lowpass"; bajo.frequency.value = 3800;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.25);
    s.connect(alto).connect(bajo).connect(g).connect(ac.destination); s.start(t);
    lluvia = { s, g };
  };
  const bajarLluvia = (seg = 0.8) => {
    if (!lluvia) return;
    const { s, g } = lluvia, t = ahora(); lluvia = null;
    g.gain.cancelScheduledValues(t); g.gain.setValueAtTime(Math.max(g.gain.value, 0.0001), t); g.gain.exponentialRampToValueAtTime(0.0001, t + seg);
    s.stop(t + seg + 0.05);
  };
  /** tono senoidal que se desliza y tiembla apenas (el «ovni» lejano) */
  const avistamiento = (vol) => {
    const t = ahora(), o = ac.createOscillator(), lfo = ac.createOscillator(), lg = ac.createGain(), g = ac.createGain(), fl = ac.createBiquadFilter();
    o.type = "sine"; o.frequency.setValueAtTime(196, t); o.frequency.exponentialRampToValueAtTime(294, t + 1.6);
    lfo.frequency.value = 5.5; lg.gain.value = 4; lfo.connect(lg).connect(o.frequency);
    fl.type = "lowpass"; fl.frequency.value = 1200;
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.5); g.gain.exponentialRampToValueAtTime(0.0001, t + 2.2);
    o.connect(fl).connect(g).connect(ac.destination); o.start(t); lfo.start(t); o.stop(t + 2.3); lfo.stop(t + 2.3);
  };
  return {
    encender() { prenderLluvia(0.018); },
    barrido() {},
    bip() {},
    fax() {},
    sello() { bajarLluvia(1.2); avistamiento(0.03); },
    acceso() { bajarLluvia(1.2); avistamiento(0.022); },
    apagar() { bajarLluvia(0.3); },
  };
}

export default function Intro() {
  const [fase, setFase] = useState("inicio"); // inicio · apagada · encendiendo · escaneando · fin · fuera
  const [lineas, setLineas] = useState([]);
  const [final, setFinal] = useState(null);
  const [mudo, setMudo] = useState(false);
  const yo = useFk();
  const yoRef = useRef(yo); yoRef.current = yo;
  const ac = useRef(null), snd = useRef(null), corriendo = useRef(false);
  const estatica = useRef(null);
  const cerrado = useRef(false); // si se salteó, lo que seguía del escaneo no la vuelve a abrir

  // ¿Corresponde mostrarla? (una vez por sesión, solo en la portada, sin ?historia=)
  useEffect(() => {
    let ya = false;
    try { ya = sessionStorage.getItem(CLAVE) === "1" || new URLSearchParams(location.search).has("historia") || location.pathname !== "/"; } catch {}
    if (ya) { setFase("fuera"); return; } // eslint-disable-line react-hooks/set-state-in-effect -- se decide una vez, al entrar
    window.__fkIntroActiva = true;
    try { sessionStorage.setItem(CLAVE, "1"); } catch {}
    let m = false; try { m = localStorage.getItem(MUTE) === "1"; } catch {}
    setMudo(m);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) { terminar(true); return; }
    // si el navegador ya deja sonar (visitante frecuente), arranca sola; si no, espera el toque o arranca muda a los 2,5 s
    const a = crearAudio(); ac.current = a;
    if (a && a.state === "running" && !m) { encender(); return; }
    setFase("apagada");
    const t = setTimeout(() => encender(), 4000);
    return () => clearTimeout(t);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Estática de la tele sin señal (canvas chiquito, estirado)
  useEffect(() => {
    if (fase !== "encendiendo" && fase !== "escaneando") return;
    const c = estatica.current; if (!c) return;
    const x = c.getContext("2d"), img = x.createImageData(c.width, c.height); let id;
    const pinta = () => { const d = img.data; for (let i = 0; i < d.length; i += 4) { const v = Math.random() * 255; d[i] = d[i + 1] = d[i + 2] = v; d[i + 3] = 255; } x.putImageData(img, 0, 0); id = requestAnimationFrame(pinta); };
    pinta(); return () => cancelAnimationFrame(id);
  }, [fase]);

  function terminar(rapido) {
    if (cerrado.current) return; cerrado.current = true;
    snd.current?.apagar?.();
    setFase("fin");
    setTimeout(() => { setFase("fuera"); window.__fkIntroActiva = false; window.dispatchEvent(new Event("fk-intro-fin")); }, rapido ? 250 : 700);
  }

  async function encender() {
    if (corriendo.current) return; corriendo.current = true;
    let a = ac.current;
    if (!a) a = ac.current = crearAudio();
    // sin un toque, resume() nunca responde: se espera como mucho 200 ms y, si no se habilitó, la tele se prende muda
    try { if (a && a.state !== "running") await Promise.race([a.resume(), new Promise((r) => setTimeout(r, 200))]); } catch {}
    let m = false; try { m = localStorage.getItem(MUTE) === "1"; } catch {}
    snd.current = a && a.state === "running" && !m ? sonidos(a) : null;
    setFase("encendiendo"); snd.current?.encender();
    // espera la cuenta hasta 600 ms (si no llega, arranca como invitado)
    const t0 = Date.now(); while (yoRef.current === null && Date.now() - t0 < 600) await new Promise((r) => setTimeout(r, 50));
    await new Promise((r) => setTimeout(r, Math.max(0, 450 - (Date.now() - t0))));
    escanear(yoRef.current);
  }

  async function escanear(u) {
    const ahora = new Date(), h = ahora.getHours();
    const sellos = (() => { try { return leerSellos().length; } catch { return 0; } })();
    let visitas = 1, ultima = 0;
    try { const v = JSON.parse(localStorage.getItem("fgk-intro-visitas") || "{}"); visitas = (v.n || 0) + 1; ultima = v.t || 0; localStorage.setItem("fgk-intro-visitas", JSON.stringify({ n: visitas, t: Date.now() })); } catch {}
    const reloj = ahora.toLocaleTimeString("es-AR", { hour: "2-digit", minute: "2-digit", hourCycle: "h23" });
    const logueado = !!u?.sesion;
    let L;
    if (logueado) {
      const nombre = (u.nombre || "").trim().split(" ")[0] || `@${u.usuario}`;
      const usadas = (u.apps || []).length;
      const ult = [...(u.apps || [])].sort((x, y) => String(y.uso || "").localeCompare(String(x.uso || "")))[0];
      const nombreUlt = ult && (u.catalogo || []).find((c) => c.id === ult.id)?.nombre;
      L = [
        `> ${reloj} · ${saludo(h)}`,
        `> IDENTIDAD: @${u.usuario}`,
        usadas ? `> Usás ${usadas} ${usadas === 1 ? "app" : "apps"} de FUNGIRAK${nombreUlt ? ` · la última: ${nombreUlt}` : ""}` : "> Todavía no abriste ninguna app con tu cuenta",
        `> Pasaporte: ${sellos} de ${SELLOS.length} sellos`,
        u.plan?.nombre ? `> Plan ${u.plan.nombre} ✦ activo` : `> ${aparato()}`,
        lugar() && `> 📍 ${lugar()}`,
      ].filter(Boolean);
      setFinal({ tipo: "yo", titulo: `Hola, ${nombre}.`, sub: "Identidad confirmada. Bienvenido/a de vuelta.", foto: u.foto, inicial: u.inicial || nombre[0] });
    } else {
      L = [
        `> ${reloj} · ${saludo(h)}`,
        lugar() && `> 📍 ${lugar()} (por tu reloj)`,
        `> ${aparato()}`,
        origen() && `> ${origen()}`,
        visitas > 1 ? `> Visita n.º ${visitas} · la última fue ${hace(Date.now() - ultima)}${sellos ? ` · ${sellos} sellos` : ""}` : "> Primera visita registrada en este aparato",
      ].filter(Boolean);
      setFinal({ tipo: "invitado", titulo: "Sujeto no identificado.", sub: "Acceso de invitado concedido." });
    }
    if (cerrado.current) return;
    setFase("escaneando");
    const DUR = 3000, paso = DUR / (L.length + 1);
    snd.current?.barrido(DUR / 1000);
    for (let i = 0; i < L.length; i++) { await new Promise((r) => setTimeout(r, paso)); if (cerrado.current) return; setLineas((x) => [...x, L[i]]); snd.current?.bip(i); }
    if (logueado && u.foto) snd.current?.fax();
    await new Promise((r) => setTimeout(r, paso));
    setFase((f) => (f === "escaneando" ? "cierre" : f));
    if (logueado) { snd.current?.sello(); try { navigator.vibrate?.(30); } catch {} } else snd.current?.acceso();
    await new Promise((r) => setTimeout(r, 2200));
    terminar(false);
  }

  const alternarSonido = (e) => {
    e.stopPropagation();
    const n = !mudo; setMudo(n);
    try { localStorage.setItem(MUTE, n ? "1" : "0"); } catch {}
    snd.current?.apagar?.();
    snd.current = n || !ac.current ? null : sonidos(ac.current);
  };

  if (fase === "fuera") return null;
  return (
    <div className={`intro fase-${fase}`} role="presentation" onClick={() => (fase === "apagada" ? encender() : fase !== "inicio" && terminar(true))}>
      {/* si ya se vio en esta sesión, ni se pinta (sin parpadeo negro al recargar) */}
      <script dangerouslySetInnerHTML={{ __html: `try{if(sessionStorage.getItem("${CLAVE}")==="1"||location.pathname!=="/")document.documentElement.dataset.introVista="1"}catch(e){}` }} />
      <canvas ref={estatica} className="intro-estatica" width="160" height="90" aria-hidden="true" />
      <div className="intro-tubo" aria-hidden="true" />
      {fase === "apagada" && (
        <button type="button" className="intro-prender" onClick={(e) => { e.stopPropagation(); encender(); }}>
          <span className="intro-led" aria-hidden="true" />
          <b>Tocá para encender</b>
          <small>FUNGIRAK · canal 1</small>
        </button>
      )}
      {(fase === "escaneando" || fase === "cierre" || fase === "fin") && (
        <div className="intro-pantalla">
          <span className="intro-linea" aria-hidden="true" />
          <ul className="intro-datos" aria-live="polite">{lineas.map((l, i) => <li key={i}>{l}</li>)}</ul>
          {final && (fase === "cierre" || fase === "fin") && (
            <div className={`intro-final ${final.tipo}`}>
              {final.tipo === "yo" && (final.foto
                // eslint-disable-next-line @next/next/no-img-element -- foto de la cuenta FUNGIRAK
                ? <img className="intro-foto" src={final.foto} alt="" width="84" height="84" />
                : <span className="intro-foto intro-inicial">{final.inicial}</span>)}
              <b>{final.titulo}</b><small>{final.sub}</small>
              {final.tipo === "yo" && <span className="intro-sello" aria-hidden="true">FUNGIRAK<br />✓</span>}
            </div>
          )}
        </div>
      )}
      {fase !== "inicio" && fase !== "apagada" && <button type="button" className="intro-mudo" onClick={alternarSonido} aria-label={mudo ? "Activar sonido" : "Silenciar"}>{mudo ? "🔇" : "🔊"}</button>}
      {fase !== "inicio" && <span className="intro-saltear">Tocá para saltear</span>}
    </div>
  );
}
