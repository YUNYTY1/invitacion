import { useState } from "react";
import { CONFIG as C } from "../config";

export default function Apertura({ onAbrir }) {
  const [abre, setAbre] = useState(false);
  const [fin, setFin] = useState(false);
  if (fin) return null;
  const tocar = () => { setAbre(true); onAbrir(); setTimeout(() => setFin(true), 2000); };
  return (
    <div className={`telon ${abre ? "abre" : ""}`}>
      <div>
        <p className="kicker">{C.apodo} cumple {C.edad}</p>
        <button className="sello block" onClick={tocar} disabled={abre} aria-label="Abrir invitación">
          <span className="aro" />
          <span className="mitad izq">{C.edad}</span><span className="mitad der">{C.edad}</span>
          {Array.from({ length: 28 }, (_, i) => <i key={i} className="chispa" style={{ "--a": `${i * 13}deg`, "--d": `${110 + (i % 4) * 45}px` }} />)}
        </button>
        <p className="italic text-suave">Toca el sello para abrir</p>
      </div>
    </div>
  );
}
