import { useEffect, useState } from "react";
import { CONFIG as C } from "../config";

const INTERVALO_MS = 2500;

export default function FotoHero({ visible }) {
  const fotos = (Array.isArray(C.fotosHero) && C.fotosHero.length > 0 ? C.fotosHero : [C.foto])
    .filter(Boolean)
    .slice(0, 3);

  const [indice, setIndice] = useState(0);
  const [fallas, setFallas] = useState({});
  const [calma, setCalma] = useState(() => document.documentElement.classList.contains("calma"));

  useEffect(() => {
    const observer = new MutationObserver(() => {
      setCalma(document.documentElement.classList.contains("calma"));
    });
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!visible || fotos.length <= 1 || calma) return;

    const timer = setInterval(() => {
      setIndice((prev) => (prev + 1) % fotos.length);
    }, INTERVALO_MS);

    return () => clearInterval(timer);
  }, [visible, fotos.length, calma]);

  const marcarFalla = (src) => {
    setFallas((prev) => ({ ...prev, [src]: true }));
  };

  const todasFallaron = fotos.every((src) => fallas[src]);

  return (
    <div className={`retrato ${visible ? "entra" : ""}`}>
      <style>{`
        @keyframes zoomFotoHero {
          0% { transform: scale(1); }
          100% { transform: scale(1.1); }
        }
      `}</style>
      <span className="halo" />
      <div className="marco-foto relative overflow-hidden">
        {todasFallaron ? (
          <span className="inicial">{C.apodo[0]}</span>
        ) : (
          fotos.map((src, i) => {
            const activa = i === indice;
            if (fallas[src]) return null;
            return (
              <img
                key={`${src}-${i}`}
                src={src}
                alt={`Foto ${i + 1} de ${C.apodo}`}
                style={{
                  objectPosition: C.fotoPosicion,
                  opacity: activa ? 1 : 0,
                  transition: calma ? "none" : "opacity 500ms ease",
                  animation:
                    activa && !calma
                      ? `zoomFotoHero ${INTERVALO_MS}ms ease-out forwards`
                      : "none",
                }}
                className="absolute inset-0 h-full w-full object-cover"
                onError={() => marcarFalla(src)}
              />
            );
          })
        )}
      </div>
      <span className="medalla"><b>{C.edad}</b>años</span>
    </div>
  );
}