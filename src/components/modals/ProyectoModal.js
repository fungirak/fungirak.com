"use client";
import { useFk, botonesApp } from "@/lib/fk-cliente";
import { useEffect, useState } from "react";
import Modal from "../Modal";
import { proyecto, INDUSTRIAS } from "@/data/proyectos";
import { VISTAZO } from "@/data/vistazo";
import { LINKS } from "@/data/perfil";
import { useLang, tx } from "@/lib/i18n";
import { avisarPorMail } from "@/lib/avisoMail";
import { Casa, Llave, Persona, Flecha, Linkedin, Instagram } from "../Iconos";

function Aplauso({ id, valor, onAplauso }) {
  const { ui } = useLang();
  const [bursts, setBursts] = useState([]);
  const [dados, setDados] = useState(() => {
    try {
      return Number(sessionStorage.getItem(`fgk-aplauso-${id}`) || 0);
    } catch {
      return 0;
    }
  });
  const click = () => {
    if (dados >= 10) return;
    const n = dados + 1;
    setDados(n);
    try {
      sessionStorage.setItem(`fgk-aplauso-${id}`, String(n));
    } catch {}
    const k = Date.now();
    setBursts((b) => [...b, k]);
    setTimeout(() => setBursts((b) => b.filter((x) => x !== k)), 900);
    onAplauso(id);
  };
  return (
    <button className="btn ghost aplauso" onClick={click} aria-label={ui.aplaudir} title={dados >= 10 ? "¡Gracias! 💚" : undefined}>
      👏 {valor || 0} <span style={{ fontWeight: 600, textTransform: "none" }}>{ui.aplausos}</span>
      {bursts.map((k) => (
        <span key={k} className="burst">👏</span>
      ))}
    </button>
  );
}

function TeamJoy({ p, lang }) {
  const es = lang === "es";
  const items = es
    ? [
        ["✨", "Oficinas y comunidades", "Creá o unite a tu oficina."],
        ["💰", "Finanzas sociales", "Colectas y campañas de donación, integradas con Mercado Pago."],
        ["🤝", "Compras grupales", "Propuestas con votación y transferencia de pagos al instante."],
        ["🎉", "Eventos", "Almuerzos, after offices y eventos en un toque."],
        ["🗳️", "Interacción", "Encuestas, preguntas y concursos."],
        ["🏅", "Gamificación", "Ganá coins e insignias, comprá y vendé stickers para tu perfil."],
        ["🔄", "Conexión diaria", "Rutinas (historias) y metas del día (estados)."],
      ]
    : [
        ["✨", "Offices & communities", "Create or join your office."],
        ["💰", "Social finance", "Fundraisers and donation campaigns, integrated with Mercado Pago."],
        ["🤝", "Group purchases", "Voted proposals and instant payment transfers."],
        ["🎉", "Events", "Lunches, after-offices and events in one tap."],
        ["🗳️", "Interaction", "Polls, questions and raffles."],
        ["🏅", "Gamification", "Earn coins and badges, buy and sell stickers for your profile."],
        ["🔄", "Daily connection", "Routines (stories) and goals of the day (statuses)."],
      ];
  return (
    <>
      <div style={{ display: "flex", gap: 18, alignItems: "center", flexWrap: "wrap" }}>
        <img src="/img/teamjoy-logo-sq.jpg" alt="Team Joy" width={110} height={110} style={{ flex: "none", objectFit: "cover", borderRadius: "50%", background: "#fff", boxShadow: "0 0 0 4px #00e676, 0 0 40px rgba(0,230,118,.45)" }} />
        <div style={{ flex: 1, minWidth: 220 }}>
          <p className="cita" style={{ "--c": "#00c853" }}>{es ? "La experiencia lúdica para la oficina." : "The playful experience for the office."}</p>
          <p style={{ margin: 0 }}>
            {es ? (
              <>🌈 <b>Team Joy</b> es la <b>red social de cultura laboral para equipos del sector público y privado</b>: creás o te sumás a tu oficina virtual y compartís tu día a día de trabajo. Pensada para revitalizar la vida laboral y combatir el burnout.</>
            ) : (
              <>🌈 <b>Team Joy</b> is the <b>work-culture social network for public and private sector teams</b>: create or join your virtual office and share your workday. Designed to revitalize work life and fight burnout.</>
            )}
          </p>
        </div>
      </div>
      <div className="datos">
        <div className="dato"><b>🎯</b><span>{es ? "Misión: crear comunidad y transformar la rutina en una experiencia significativa." : "Mission: build community and turn routine into a meaningful experience."}</span></div>
        <div className="dato"><b>📈</b><span>{es ? "Impacto: mejor cultura organizacional, más conexión y equipos motivados." : "Impact: better organizational culture, more connection, motivated teams."}</span></div>
      </div>
      <h3>💡 {es ? "Características principales" : "Main features"}</h3>
      <ul className="lista-emoji">
        {items.map(([i, t, d]) => (
          <li key={t}><span>{i}</span><span><b>{t}:</b> {d}</span></li>
        ))}
      </ul>
      <h3>🔗 {es ? "Seguí a Team Joy" : "Follow Team Joy"}</h3>
      <div className="acciones" style={{ marginTop: 0 }}>
        <a className="btn small ghost" href={LINKS.teamjoyLinkedin} target="_blank" rel="noopener noreferrer"><Linkedin width={14} height={14} /> {es ? "Página" : "Page"}</a>
        <a className="btn small ghost" href={LINKS.teamjoyLinkedinPerfil} target="_blank" rel="noopener noreferrer"><Linkedin width={14} height={14} /> {es ? "Perfil" : "Profile"}</a>
        <a className="btn small ghost" href={LINKS.teamjoyInstagram} target="_blank" rel="noopener noreferrer"><Instagram width={14} height={14} /> @teamjoy.app</a>
        <a className="btn small ghost" href={LINKS.teamjoyPerfil} target="_blank" rel="noopener noreferrer">🍄 {es ? "Mi perfil en Team Joy" : "My Team Joy profile"}</a>
      </div>
    </>
  );
}

function Problematica({ p, lang }) {
  const es = lang === "es";
  return (
    <>
      <div className="roles-grandes" aria-hidden="true">
        <div><span><Casa width={30} height={30} style={{ color: "#4A90E2" }} /></span>{es ? "Propietario" : "Owner"}</div>
        <div><span><Llave width={28} height={28} style={{ color: "#F5C542" }} /></span>{es ? "Técnico" : "Technician"}</div>
        <div><span><Persona width={28} height={28} style={{ color: "#50C878" }} /></span>{es ? "Inquilino" : "Tenant"}</div>
      </div>
      {p.problema[lang].map((t, i) => (
        <p key={i} className={i === 0 ? "cita" : ""}>{t}</p>
      ))}
    </>
  );
}

// "Avisame cuando salga": deja el email ahí mismo (sin saltar a Hablemos) y le llega a Gabriel por FormSubmit.
const leerLS = (k) => { try { return JSON.parse(localStorage.getItem(k)); } catch { return null; } };
function AvisoSalida({ p, es }) {
  const clave = `fgk-aviso-${p.id}`;
  const [abierto, setAbierto] = useState(false);
  const [estado, setEstado] = useState(() => (typeof window !== "undefined" && leerLS(clave) ? "ok" : "form"));
  const [nombre, setNombre] = useState(() => (typeof window !== "undefined" && leerLS("fgk-visitante")?.nombre) || "");
  const [email, setEmail] = useState("");
  const [hp, setHp] = useState("");
  const titulo = tx(p.nombre, es ? "es" : "en");
  const enviar = async (e) => {
    e.preventDefault();
    if (hp || estado === "enviando") return;
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) return setEstado("email");
    setEstado("enviando");
    const ok = await avisarPorMail(`🔔 fungirak.com · Avisame cuando salga: ${titulo}`,
      { Proyecto: titulo, Email: email.trim(), Nombre: nombre.trim() || "-", Idioma: es ? "es" : "en" }, email.trim());
    if (ok) { try { localStorage.setItem(clave, JSON.stringify({ email: email.trim(), at: Date.now() })); } catch {} setEstado("ok"); }
    else setEstado("error");
  };
  if (estado === "ok") return <p className="aviso-ok">✅ {es ? `¡Listo! Te aviso apenas salga ${titulo}.` : `Done! I'll let you know as soon as ${titulo} is out.`}</p>;
  if (!abierto) return <button className="btn" onClick={() => setAbierto(true)}>🔔 {es ? "Avisame cuando salga" : "Let me know"}</button>;
  return (
    <form className="aviso-form" onSubmit={enviar}>
      <div className="campo">
        <label htmlFor={`av-mail-${p.id}`}>{es ? "Tu email" : "Your email"}</label>
        <input id={`av-mail-${p.id}`} type="email" inputMode="email" autoComplete="email" autoFocus required maxLength={120} placeholder={es ? "tu@email.com" : "you@email.com"} value={email} onChange={(e) => { setEmail(e.target.value); if (estado !== "form") setEstado("form"); }} />
      </div>
      <div className="campo">
        <label htmlFor={`av-nom-${p.id}`}>{es ? "Tu nombre (opcional)" : "Your name (optional)"}</label>
        <input id={`av-nom-${p.id}`} autoComplete="given-name" maxLength={40} value={nombre} onChange={(e) => setNombre(e.target.value)} />
      </div>
      <input className="honeypot" tabIndex={-1} autoComplete="off" aria-hidden="true" value={hp} onChange={(e) => setHp(e.target.value)} />
      {estado === "email" && <p className="aviso-err">{es ? "Revisá el email, parece que le falta algo." : "Check your email, something seems off."}</p>}
      {estado === "error" && <p className="aviso-err">{es ? "No se pudo enviar. Probá de nuevo en un ratito." : "It couldn't be sent. Please try again in a bit."}</p>}
      <div className="acciones">
        <button className="btn" disabled={estado === "enviando"}>{estado === "enviando" ? (es ? "Enviando…" : "Sending…") : `🔔 ${es ? "Avisame" : "Notify me"}`}</button>
        <button type="button" className="btn ghost" onClick={() => setAbierto(false)}>{es ? "Cancelar" : "Cancel"}</button>
      </div>
      <small className="aviso-nota">{es ? "Solo lo uso para avisarte de este lanzamiento. Nada de spam." : "I'll only use it to tell you about this release. No spam."}</small>
    </form>
  );
}

function Proximo({ p, lang }) {
  const es = lang === "es";
  const ep = p.tipo === "ep";
  return (
    <>
      <div className="proximo">
        {ep ? <div className="vinyl" style={{ "--c": p.color, width: 150, height: 150, animationPlayState: "running" }} /> : <div className="book" style={{ "--c": p.color, width: 110, height: 150, fontSize: "2rem" }}>{p.id === "libro-1" ? "I" : "II"}</div>}
        <div>
          <p className="cita" style={{ "--c": p.color }}>
            {ep
              ? es ? "Mi primer EP, con música propia. Muy pronto." : "My first EP, with my own music. Coming very soon."
              : es ? "Un libro mío está en camino. Muy pronto vas a poder leerlo." : "A book of mine is on its way. Very soon you'll be able to read it."}
          </p>
          {ep && (
            <div className="ondas" aria-hidden="true">
              {Array.from({ length: 24 }, (_, i) => <i key={i} style={{ animationDelay: `${-i * 0.07}s`, height: `${30 + ((i * 37) % 70)}%` }} />)}
            </div>
          )}
          <p>{es ? "Si querés enterarte apenas salga, dejame tu contacto y te aviso personalmente." : "If you want to know the moment it's out, leave me your contact and I'll tell you myself."}</p>
          <AvisoSalida p={p} es={es} />
          {ep && <div className="acciones"><a className="btn ghost" href={LINKS.youtube} target="_blank" rel="noopener noreferrer">▶ YouTube @fungirak</a></div>}
        </div>
      </div>
    </>
  );
}

function Generico({ p, lang }) {
  const { ui } = useLang();
  return (
    <>
      {p.lema && <p className="cita" style={{ "--c": p.color }}>{tx(p.lema, lang)}</p>}
      <p>{tx(p.descripcion, lang)}</p>
      {p.datos && (
        <div className="datos">
          {p.datos.map((d) => (
            <div className="dato" key={d.n + d.es}><b>{d.n}</b><span>{tx(d, lang)}</span></div>
          ))}
        </div>
      )}
      {p.destacados && (
        <>
          <h3>✨ {ui.destacados}</h3>
          <ul className="lista-emoji">
            {p.destacados[lang].map((d) => <li key={d}><span>🍄</span><span>{d}</span></li>)}
          </ul>
        </>
      )}
    </>
  );
}

// «Abrir» (si ya usás la app o no es de las que entran con FUNGIRAK), «Probar con tu cuenta» (con sesión, app nueva: un clic y adentro),
// o «Abrir» + «Entrar con FUNGIRAK» (sin sesión: la cuenta te deja adentro de esta y de todas).
function BotonesApp({ p, ui }) {
  const yo = useFk();
  const b = botonesApp(p.url, yo);
  const estilo = { "--b": p.color === "#E5E5E5" ? "#1f2937" : p.color, "--bd": "rgba(0,0,0,.35)", "--fg": "#fff" };
  // Mientras se consulta la sesión (yo === null) se reserva el lugar de los dos botones, invisibles: antes aparecía «Abrir» solo y
  // después se sumaba «Entrar con FUNGIRAK» (o cambiaba el texto), y los botones se movían. Al llegar la respuesta, entran con un fundido.
  if (yo === null) return (
    <span aria-hidden="true" style={{ display: "inline-flex", gap: 8, flexWrap: "wrap", alignItems: "center", visibility: "hidden" }}>
      <span className="btn">{ui.verSitio} <Flecha width={14} height={14} /></span><span className="btn ghost">{ui.entrarFk}</span>
    </span>
  );
  return (
    <span className="botones-app" style={{ display: "inline-flex", gap: 8, flexWrap: "wrap", alignItems: "center" }}>
      <a className="btn" href={b.abrir} target="_blank" rel="noopener noreferrer" style={estilo}>{yo?.sesion && b.usada === false ? ui.probarCuenta : ui.verSitio} <Flecha width={14} height={14} /></a>
      {b.entrar && <a className="btn ghost" href={b.entrar} target="_blank" rel="noopener noreferrer">{ui.entrarFk}</a>}
    </span>
  );
}


// Vistazo: la app como se ve de verdad en el celu (3 capturas reales que pasan solas) y sus botones principales, que abren esa sección.
function Vistazo({ p, lang }) {
  const acc = VISTAZO[p.id];
  const [i, setI] = useState(0), [pausa, setPausa] = useState(false);
  useEffect(() => { if (pausa || matchMedia("(prefers-reduced-motion: reduce)").matches) return; const t = setInterval(() => setI((x) => (x + 1) % 3), 3200); return () => clearInterval(t); }, [pausa]);
  if (!acc || !p.url || p.fila > 5) return null;
  const es = lang !== "en", nombre = tx(p.nombre, lang);
  return (
    <section className="vistazo" style={{ "--c": p.color }} aria-label={es ? `Así se ve ${nombre} en el celu` : `${nombre} on a phone`}>
      <div className="vz-cel" onPointerEnter={() => setPausa(true)} onPointerLeave={() => setPausa(false)}>
        <span className="vz-isla" aria-hidden="true" />
        <div className="vz-pantalla">
          {[1, 2, 3].map((n, k) => <img key={n} src={`/vistazo/${p.id}-${n}.webp`} alt={k === i ? (es ? `Pantalla ${n} de ${nombre}` : `${nombre} screen ${n}`) : ""} loading="lazy" decoding="async" className={k === i ? "on" : ""} />)}
        </div>
        <div className="vz-puntos" role="tablist">{[0, 1, 2].map((k) => <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={es ? `Pantalla ${k + 1}` : `Screen ${k + 1}`} className={k === i ? "on" : ""} onClick={() => { setI(k); setPausa(true); }} />)}</div>
      </div>
      <div className="vz-lado">
        <p className="vz-t">{es ? "Así se ve en tu celu" : "How it looks on your phone"}</p>
        <h3>{es ? "Qué podés hacer" : "What you can do"}</h3>
        <ul className="vz-acciones">
          {acc.map(([ico, t, ruta]) => (
            <li key={ruta + tx(t, lang)}><a href={p.url.replace(/\/$/, "") + ruta} target="_blank" rel="noopener noreferrer"><span className="vz-ico" aria-hidden="true">{ico}</span><b>{tx(t, lang)}</b><Flecha width={14} height={14} /></a></li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export default function ProyectoModal({ id, onClose, abrir, stats, onAplauso }) {
  const { lang, ui } = useLang();
  const p = proyecto(id);
  const [adulto, setAdulto] = useState(() => {
    try {
      return sessionStorage.getItem("fgk-18") === "1";
    } catch {
      return false;
    }
  });
  if (!p) return null;

  const industrias = INDUSTRIAS.filter((i) => p.industrias.includes(i.id));
  const eyebrow = industrias.map((i) => tx(i, lang)).join(" · ");

  if (p.adultos && !adulto)
    return (
      <Modal onClose={onClose} color={p.color} head={false} label={tx(p.nombre, lang)}>
        <div className="modal-body puerta">
          <div className="ico">🔞</div>
          <h2 className="display">{tx(p.nombre, lang)}</h2>
          <p>{ui.adultos}</p>
          <div className="acciones" style={{ justifyContent: "center" }}>
            <button className="btn" onClick={() => { try { sessionStorage.setItem("fgk-18", "1"); } catch {} setAdulto(true); }}>{ui.adultosSi}</button>
            <button className="btn ghost" onClick={onClose}>{ui.adultosNo}</button>
          </div>
        </div>
      </Modal>
    );

  let cuerpo;
  if (p.id === "teamjoy") cuerpo = <TeamJoy p={p} lang={lang} />;
  else if (p.id === "problematica") cuerpo = <Problematica p={p} lang={lang} />;
  else if (p.tipo) cuerpo = <Proximo p={p} lang={lang} />;
  else cuerpo = <Generico p={p} lang={lang} />;

  return (
    <Modal onClose={onClose} color={p.color} eyebrow={eyebrow} titulo={tx(p.nombre, lang)} bajada={tx(p.tagline, lang)}>
      <div className="modal-body">
        {(p.logo || p.url) && (
          <div className="cabeza-proyecto">
            {p.logo && <img src={p.logo} alt={`Logo de ${tx(p.nombre, lang)}`} width={64} height={64} className="logo-real" />}
            {p.url && <BotonesApp p={p} ui={ui} />}
          </div>
        )}
        <Vistazo p={p} lang={lang} />
        <div className="stack" style={{ marginBottom: 14 }}>
          {p.pills.map((x) => <span key={x} className={`pill${x === "+18" ? " adult" : ""}`}>{x}</span>)}
        </div>
        {cuerpo}
        {p.stack && (
          <>
            <h3>🛠️ {ui.stack}</h3>
            <div className="stack">{p.stack.map((s) => <span className="pill" key={s}>{s}</span>)}</div>
          </>
        )}
        <div className="acciones">
          <Aplauso id={p.id} valor={stats?.aplausos?.[p.id]} onAplauso={onAplauso} />
          {p.fila >= 2 && <button className="btn ghost" onClick={() => abrir("quiz")}>🧪 {lang === "es" ? "¿Algo así para vos?" : "Something like this for you?"}</button>}
        </div>
        {p.url && <Comentarios p={p} lang={lang} />}
      </div>
    </Modal>
  );
}

// Comentarios de la app: los que dejan en su card y las respuestas a sus historias (pasan la moderación del muro; con 3 reportes se ocultan).
function Comentarios({ p, lang }) {
  const es = lang !== "en";
  const [lista, setLista] = useState(null), [texto, setTexto] = useState(""), [nombre, setNombre] = useState(""), [aviso, setAviso] = useState(""), [enviando, setEnviando] = useState(false);
  useEffect(() => { fetch(`/api/muro?app=${encodeURIComponent(p.id)}`).then((r) => r.json()).then((d) => setLista(d.comentarios || [])).catch(() => setLista([])); }, [p.id]);
  const nombreApp = tx(p.nombre, lang);
  const enviar = async (e) => {
    e.preventDefault();
    const t = texto.trim(); if (t.length < 3 || enviando) return;
    setEnviando(true); setAviso("");
    try {
      const r = await fetch("/api/muro", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ tipo: "comentario", app: p.id, texto: t, nombre: nombre.trim() || undefined }) });
      const d = await r.json().catch(() => ({}));
      if (!r.ok || !d.ok) { setAviso(d.error === "links" ? (es ? "Sin links, porfa." : "No links, please.") : d.error === "lenguaje" ? (es ? "Ese lenguaje no va." : "Mind the language.") : d.error === "limite" ? (es ? "Escribiste mucho seguido: probá en un rato." : "Too many in a row: try later.") : (es ? "No se pudo publicar." : "Could not post.")); return; }
      setLista((l) => [d.item, ...(l || [])]); setTexto("");
      avisarPorMail(`💬 Comentaron ${nombreApp} en fungirak.com`, { App: nombreApp, Nombre: nombre.trim() || "(sin nombre)", Comentario: t }).catch(() => {});
    } finally { setEnviando(false); }
  };
  const reportar = async (id) => { await fetch("/api/muro", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ accion: "reportar", id }) }).catch(() => {}); setLista((l) => l.filter((x) => x.id !== id)); };
  return (
    <section className="comentarios-app">
      <h3>💬 {es ? "Comentarios" : "Comments"} {lista?.length ? <small>({lista.length})</small> : null}</h3>
      <form onSubmit={enviar} className="comentar">
        <input value={nombre} onChange={(e) => setNombre(e.target.value)} maxLength={30} placeholder={es ? "Tu nombre (opcional)" : "Your name (optional)"} aria-label={es ? "Tu nombre" : "Your name"} />
        <textarea value={texto} onChange={(e) => setTexto(e.target.value)} maxLength={240} rows={2} placeholder={es ? `¿Qué te parece ${nombreApp}?` : `What do you think of ${nombreApp}?`} aria-label={es ? "Tu comentario" : "Your comment"} />
        <button className="btn" disabled={enviando || texto.trim().length < 3}>{es ? "Comentar" : "Comment"}</button>
        {aviso && <p className="error" role="alert">{aviso}</p>}
      </form>
      {lista === null ? null : lista.length === 0 ? <p className="muted">{es ? "Todavía no hay comentarios: ¡dejá el primero!" : "No comments yet: be the first!"}</p> : (
        <ul className="lista-comentarios">
          {lista.map((c) => (
            <li key={c.id}><b>{c.nombre || (es ? "Alguien" : "Someone")}</b> <span className="muted">· {new Date(c.creado).toLocaleDateString(es ? "es-AR" : "en-US", { day: "numeric", month: "short" })}</span><p>{c.texto}</p>
              <button type="button" className="reportar" onClick={() => reportar(c.id)} aria-label={es ? "Reportar" : "Report"}>{es ? "Reportar" : "Report"}</button></li>
          ))}
        </ul>
      )}
    </section>
  );
}
