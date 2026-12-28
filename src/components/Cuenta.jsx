import { useEffect, useState } from "react";
import { CONFIG as C } from "../config";

export default function Cuenta() {
  const [ahora, setAhora] = useState(Date.now);

  useEffect(() => {
    const t = setInterval(() => setAhora(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  const s = Math.max(0, Math.floor((Date.parse(C.fechaISO) - ahora) / 1000));
  const partes = [
    ["días", Math.floor(s / 86400)],
    ["hs", Math.floor(s / 3600) % 24],
    ["min", Math.floor(s / 60) % 60],
    ["seg", s % 60],
  ];

  return (
    <div className="relative mx-auto flex aspect-square w-full max-w-[22rem] items-center justify-center p-5">
      <style>{`
        @keyframes cuenta-aros {
          to { transform: rotate(360deg); }
        }
        .cuenta-aros-svg {
          animation: cuenta-aros 32s linear infinite;
        }
        html.calma .cuenta-aros-svg {
          animation: none;
        }
      `}</style>

      {/* Aros caligráficos dorados alrededor */}
      <svg
        viewBox="0 0 360 360"
        aria-hidden="true"
        className="cuenta-aros-svg pointer-events-none absolute inset-0 h-full w-full"
      >
        <g fill="none" stroke="#d9be82" strokeLinecap="round">
          <ellipse cx="180" cy="180" rx="164" ry="152" strokeWidth="1.2" strokeOpacity="0.7" transform="rotate(-12 180 180)" />
          <ellipse cx="180" cy="180" rx="158" ry="166" strokeWidth="1" strokeOpacity="0.55" transform="rotate(24 180 180)" />
          <ellipse cx="180" cy="180" rx="168" ry="156" strokeWidth="0.9" strokeOpacity="0.45" transform="rotate(62 180 180)" />
          <ellipse cx="180" cy="180" rx="154" ry="162" strokeWidth="1.1" strokeOpacity="0.6" transform="rotate(-48 180 180)" />
        </g>
      </svg>

      {/* Medallón central */}
      <div className="relative z-10 flex aspect-square w-full flex-col items-center justify-center overflow-hidden rounded-full border-2 border-oro/80 bg-crema px-5 py-6 text-fondo shadow-[0_18px_45px_rgba(0,0,0,0.45)]">
        {/* Escudo de la U como marca de agua suave */}
        <img
          src="fotos/escudo.png"
          alt=""
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 m-auto size-[76%] rounded-full object-contain opacity-[0.14] grayscale contrast-125"
          style={{
            WebkitMaskImage: "radial-gradient(circle, #000 54%, transparent 76%)",
            maskImage: "radial-gradient(circle, #000 54%, transparent 76%)",
          }}
          onError={(e) => (e.currentTarget.style.display = "none")}
        />

        <div className="relative z-10 flex w-full flex-col items-center px-2 py-3">
          <p className="text-2xl font-bold tracking-wide text-[#6e4d14] [text-shadow:0_0_10px_rgba(248,241,224,0.95),0_1px_0_rgba(248,241,224,0.95)]">
            Faltan
          </p>

          {/* Adorno caligráfico */}
          <svg
            viewBox="0 0 120 18"
            aria-hidden="true"
            className="my-1.5 h-3.5 w-24 text-[#7a5719] drop-shadow-[0_0_6px_rgba(248,241,224,0.9)]"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          >
            <path d="M12 11c18-8 34 6 48 0s30-8 48 0" />
            <circle cx="60" cy="5.5" r="1.7" fill="currentColor" stroke="none" />
          </svg>

          {/* Números */}
          <div className="mt-1 grid w-full grid-cols-4 divide-x divide-[#3a070b]/30">
            {partes.map(([n, v]) => (
              <div key={n} className="px-1">
                <b className="block text-[1.6rem] font-bold leading-none text-[#3a070b] tabular-nums [text-shadow:0_0_10px_rgba(248,241,224,0.98),0_1px_0_rgba(248,241,224,0.95)]">
                  {n === "días" ? v : String(v).padStart(2, "0")}
                </b>
                <span className="mt-1.5 block text-[0.72rem] font-semibold tracking-wide text-[#6e4d14] [text-shadow:0_0_8px_rgba(248,241,224,0.95)]">
                  {n}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}