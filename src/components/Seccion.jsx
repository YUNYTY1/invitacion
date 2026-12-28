import { useEffect, useRef } from "react";

export default function Seccion({ id, titulo, fondo, className = "", children }) {
  const ref = useRef(null);
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => e.isIntersecting && ref.current.classList.add("visible"));
    o.observe(ref.current);
    return () => o.disconnect();
  }, []);

  // En "detalles" la foto se muestra completa; en las demás secciones va de fondo.
  const destacada = id === "detalles";
  const style =
    fondo && !destacada
      ? {
          background: `linear-gradient(#4a0a0f00,#4a0a0fbb 20%,#4a0a0fbb 80%,#4a0a0f00), url("${fondo}") center/cover, var(--patron)`,
        }
      : undefined;

  return (
    <section id={id} style={style} className={`px-5 py-14 ${className}`}>
      <div ref={ref} className="aparece">
        {titulo && (
          <>
            <img
              src="fotos/escudo.png"
              alt=""
              className="mx-auto mb-3 size-11 rounded-full border border-oro/50 p-0.5 opacity-95 shadow-md"
              onError={(e) => (e.currentTarget.style.display = "none")}
            />
            <h2 className="mx-auto mb-8 max-w-xs border-b border-oro/60 pb-3 text-xl uppercase tracking-[0.22em] text-oro">
              {titulo}
            </h2>
          </>
        )}
        {destacada && fondo && (
          <figure className="foto-detalles relative mb-8 overflow-hidden rounded-2xl border-2 border-oro/70 bg-fondo shadow-2xl">
            <img
              src={fondo}
              alt="Foto familiar"
              className="block h-auto w-full object-cover"
              onError={(e) => (e.currentTarget.parentElement.style.display = "none")}
            />
          </figure>
        )}
        {children}
      </div>
    </section>
  );
}