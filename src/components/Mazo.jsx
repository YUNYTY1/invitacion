import { useRef, useState } from "react";
import { CONFIG as C } from "../config";

export default function Mazo() {
  const [actual, setActual] = useState(0);
  const [sale, setSale] = useState(0); // -1 izquierda, 1 derecha
  const inicio = useRef(0);
  const visor = useRef(null);
  const total = C.album.length;
  const pasar = (lado) => {
    if (sale) return;
    setSale(lado);
    setTimeout(() => { setActual((a) => (a + 1) % total); setSale(0); }, 450);
  };
  return (
    <>
      <div className="mx-auto mb-10 grid w-4/5 touch-pan-y select-none"
        onPointerDown={(e) => (inicio.current = e.clientX)}
        onPointerUp={(e) => pasar(e.clientX - inicio.current > 30 ? 1 : -1)}>
        {C.album.map(({ foto, texto }, i) => {
          const pos = (i - actual + total) % total;
          const vuela = sale && pos === 0;
          return (
            <figure key={foto} aria-hidden={pos > 0} className="[grid-area:1/1] bg-crema p-3 text-fondo shadow-2xl transition-all duration-500"
              style={{ zIndex: total - pos, opacity: vuela || pos > 3 ? 0 : 1,
                transform: vuela ? `translateX(${sale * 120}%) rotate(${sale * 18}deg)` : `translateY(${pos * 11}px) rotate(${pos ? (i % 2 ? -5 : 4) : 0}deg)` }}>
              <div className="aspect-[4/5] bg-panel bg-cover bg-center" style={{ backgroundImage: `url("${foto}")` }} />
              <figcaption className="pt-3 italic">{texto}</figcaption>
            </figure>
          );
        })}
      </div>
      <button className="btn btn-oro" onClick={() => pasar(-1)}>Siguiente foto ({actual + 1}/{total})</button>
      <button className="btn" onClick={() => visor.current.showModal()}>Ver en grande</button>
      <dialog ref={visor} className="border-4 border-double border-oro bg-fondo p-4 text-center text-oro">
        <img src={C.album[actual].foto} alt={C.album[actual].texto} className="max-h-[65svh] w-full object-contain" />
        <form method="dialog"><button className="btn">Cerrar</button></form>
      </dialog>
    </>
  );
}
