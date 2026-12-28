import { useState } from "react";
import { createPortal } from "react-dom";
import { CONFIG as C } from "../config";
import { RSVP } from "../lib/rsvp";

const animaciones = `
@keyframes u-fondo{from{opacity:0}}
@keyframes u-entra{from{transform:scale(0) rotate(-720deg)}70%{transform:scale(1.2) rotate(15deg)}}
@keyframes u-onda{from{transform:scale(.8);opacity:.9}to{transform:scale(2.2);opacity:0}}
@keyframes u-cae{to{transform:translateY(120vh) rotate(1turn)}}
@keyframes u-texto{from{opacity:0;transform:translateY(30px)}}
`;

function Celebracion({ asiste, nombre, cerrar }) {
  const va = asiste === "si";
  return createPortal(
    <div role="dialog" aria-modal="true" onClick={cerrar}
      className="fixed inset-0 z-50 flex flex-col items-center justify-center overflow-hidden bg-fondo/95 p-6 text-center"
      style={{ animation: "u-fondo .4s both" }}>
      <style>{animaciones}</style>

      {va && Array.from({ length: 24 }, (_, i) => (
        <img key={i} src="fotos/escudo.png" alt="" className="absolute -top-12 size-8 rounded-full"
          style={{ left: `${(i * 41) % 100}%`, animation: `u-cae ${2.5 + (i % 5) * 0.5}s ${(i % 8) * 0.25}s linear infinite` }} />
      ))}

      <div className="relative size-[min(65vw,40svh)]">
        {va && [0, 0.5, 1].map((d) => (
          <span key={d} className="absolute inset-0 rounded-full border-4 border-oro opacity-0"
            style={{ animation: `u-onda 1.5s ${d}s ease-out infinite` }} />
        ))}
        <img src="fotos/escudo.png" alt="Escudo de la U" className="relative size-full rounded-full shadow-2xl"
          style={{ animation: "u-entra 1.1s cubic-bezier(.2,.8,.3,1) both" }} />
      </div>

      <div className="relative mt-10" style={{ animation: "u-texto .7s .8s both" }}>
        <p className="text-4xl italic">{va ? "¡Te esperamos!" : "Gracias por avisar"}</p>
        <p className="mt-2 text-xl">{nombre}</p>
        <button type="button" autoFocus className="btn btn-oro mt-6" onClick={cerrar}>Cerrar</button>
      </div>
    </div>,
    document.body
  );
}

export default function Rsvp({ invitado, pases }) {
  const previa = RSVP.leer();
  const [confirmado, setConfirmado] = useState(previa?.asiste ? previa : null);
  const [editando, setEditando] = useState(!previa?.asiste);
  const [nombreInicial, setNombreInicial] = useState(invitado || previa?.nombre || "");
  const max = Math.min(10, Math.max(1, parseInt(pases, 10) || 1));
  const [respuesta, setRespuesta] = useState(null);
  const [estado, setEstado] = useState("");

  function enviar(e) {
    e.preventDefault();
    const asiste = e.nativeEvent.submitter.value;
    const form = new FormData(e.currentTarget);
    const nombre = String(form.get("nombre") || "").trim();
    const personas = Number(form.get("personas")) || 1;
    const mensaje = String(form.get("mensaje") || "").trim();

    if (!nombre) return;

    const datos = { nombre, personas, mensaje, asiste };
    try { localStorage.setItem("invitacion-rsvp", JSON.stringify(datos)); } catch {}
    setConfirmado(datos);
    setEditando(false);
    setRespuesta(datos);

    const numero = String(C.whatsapp || "").replace(/\D/g, "");
    if (!numero) {
      setEstado("Falta configurar tu número en C.whatsapp (src/config.js).");
      return;
    }

    const textoPersonas = personas > 1 ? ` (${personas} personas)` : " (1 persona)";
    const lineas = [
      `¡Hola! Soy *${nombre}*.`,
      asiste === "si"
        ? `Confirmo que *SÍ asistiré* a los 50 de Pocho${textoPersonas}.`
        : `Lamentablemente *no podré asistir* a los 50 de Pocho.`,
    ];
    if (mensaje) lineas.push(`Comentario: ${mensaje}`);

    const urlWa = `https://wa.me/${numero}?text=${encodeURIComponent(lineas.join("\n"))}`;
    window.open(urlWa, "_blank", "noopener,noreferrer");
    setEstado("Confirmación lista en WhatsApp.");
  }

  // Vista cuando ya confirmó (evita envíos repetidos por error o broma)
  if (confirmado && !editando) {
    const va = confirmado.asiste === "si";
    return (
      <div className="rounded-2xl bg-fondo/90 p-6 text-center">
        <p className="text-xl font-semibold text-oro">
          {va ? "¡Gracias por confirmar!" : "Gracias por avisarnos"}
        </p>
        <p className="mt-2 text-crema">
          <b>{confirmado.nombre}</b>, ya enviaste tu respuesta:{" "}
          <span className="text-oro">{va ? "Sí, asistiré" : "No podré"}</span>
          {va && confirmado.personas > 1 ? ` (${confirmado.personas} personas)` : ""}.
        </p>
        {confirmado.mensaje && (
          <p className="mt-2 text-sm italic text-suave">“{confirmado.mensaje}”</p>
        )}
        <button
          type="button"
          onClick={() => {
            setNombreInicial(confirmado.nombre);
            setEditando(true);
            setEstado("");
          }}
          className="mt-5 text-xs text-suave underline hover:text-crema"
        >
          Cambiar mi respuesta
        </button>

        {respuesta && <Celebracion {...respuesta} cerrar={() => setRespuesta(null)} />}
      </div>
    );
  }

  return (
    <form onSubmit={enviar} className="rounded-2xl bg-fondo/90 p-5">
      <input
        name="nombre"
        required
        pattern=".*\S.*"
        maxLength={80}
        autoComplete="off"
        aria-label="Tu nombre"
        placeholder="Escribe tu nombre"
        value={nombreInicial}
        onChange={(e) => setNombreInicial(e.target.value)}
        className="campo text-center"
      />

      {max > 1 && (
        <label className="kicker">¿Cuántos van?
          <select name="personas" defaultValue={Math.min(max, confirmado?.personas || 1)} className="campo text-center">
            {Array.from({ length: max }, (_, i) => <option key={i}>{i + 1}</option>)}
          </select>
        </label>
      )}

      <textarea
        name="mensaje"
        rows={2}
        maxLength={250}
        aria-label="Comentario o mensaje (opcional)"
        placeholder="Deja un mensaje o comentario (opcional)"
        defaultValue={confirmado?.mensaje || ""}
        className="campo resize-none text-center"
      />

      <button value="si" className="btn btn-oro">Sí, asistiré</button>
      <button value="no" className="btn">No podré</button>
      {confirmado && (
        <button
          type="button"
          onClick={() => setEditando(false)}
          className="mt-3 text-xs text-suave underline"
        >
          Cancelar
        </button>
      )}
      <p role="status" className="mt-3 text-sm text-suave">{estado}</p>

      {respuesta && <Celebracion {...respuesta} cerrar={() => setRespuesta(null)} />}
    </form>
  );
}