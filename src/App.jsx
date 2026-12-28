import { useEffect, useRef, useState } from "react";
import { CONFIG as C } from "./config";
import Seccion from "./components/Seccion";
import Cuenta from "./components/Cuenta";
import Mazo from "./components/Mazo";
import Apertura from "./components/Apertura";
import FotoHero from "./components/FotoHero";
import Rsvp from "./components/Rsvp";
import { agregarCalendario } from "./lib/calendario";

const url = new URLSearchParams(location.search);
const VOLUMEN_MUSICA = 0.20; // 0.0 a 1.0 (20% = volumen suave y aceptable)

export default function App() {
  const [abierto, setAbierto] = useState(false);
  const [sonando, setSonando] = useState(false);
  const audio = useRef(null);
  const [copiado, setCopiado] = useState(false);
  const invitado = url.get("para")?.slice(0, 60);
  const lugar = encodeURIComponent(C.coordenadas || `${C.local}, ${C.direccion}`);
  const comoLlegar = C.mapaLink || `https://www.google.com/maps/dir/?api=1&destination=${lugar}`;
  const detalles = [["Fecha", C.fechaTexto], ["Hora", C.horaTexto], ["Local", C.local], ["Dirección", C.direccion], ["Vestimenta", C.vestimenta]];

  useEffect(() => {
    if ("scrollRestoration" in history) {
      history.scrollRestoration = "manual";
    }
    if (location.hash) {
      history.replaceState(null, "", location.pathname + location.search);
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    if (audio.current) {
      audio.current.volume = VOLUMEN_MUSICA;
    }

    const detenerMusica = () => {
      const el = audio.current;
      if (!el) return;
      el.pause();
      try {
        el.currentTime = 0;
      } catch {}
      setSonando(false);
    };

    const alCambiarVisibilidad = () => {
      if (document.hidden) {
        detenerMusica();
      }
    };

    window.addEventListener("pagehide", detenerMusica);
    window.addEventListener("beforeunload", detenerMusica);
    document.addEventListener("visibilitychange", alCambiarVisibilidad);

    return () => {
      window.removeEventListener("pagehide", detenerMusica);
      window.removeEventListener("beforeunload", detenerMusica);
      document.removeEventListener("visibilitychange", alCambiarVisibilidad);
      detenerMusica();
    };
  }, []);

  useEffect(() => {
    const html = document.documentElement;
    const body = document.body;

    if (!abierto) {
      const prevHtmlOverflow = html.style.overflow;
      const prevBodyOverflow = body.style.overflow;
      const prevBodyPosition = body.style.position;
      const prevBodyWidth = body.style.width;
      const prevBodyTop = body.style.top;
      const prevBodyTouch = body.style.touchAction;

      html.classList.add("apertura-activa");
      html.style.overflow = "hidden";
      body.style.overflow = "hidden";
      body.style.position = "fixed";
      body.style.width = "100%";
      body.style.top = "0";
      body.style.touchAction = "none";
      window.scrollTo(0, 0);

      return () => {
        html.classList.remove("apertura-activa");
        html.style.overflow = prevHtmlOverflow;
        body.style.overflow = prevBodyOverflow;
        body.style.position = prevBodyPosition;
        body.style.width = prevBodyWidth;
        body.style.top = prevBodyTop;
        body.style.touchAction = prevBodyTouch;
      };
    }

    html.classList.remove("apertura-activa");
  }, [abierto]);

  const abrir = () => {
    setAbierto(true);
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    if (audio.current) {
      audio.current.volume = VOLUMEN_MUSICA;
      audio.current.play().catch(() => {});
    }
  };

  return (
    <>
      <style>{`
        /* Evitar desbordes horizontales en celular */
        html, body, #root {
          max-width: 100%;
          overflow-x: hidden;
        }

        /* Bloqueo duro cuando la invitación aún está cerrada */
        html.apertura-activa,
        html.apertura-activa body {
          overflow: hidden !important;
          height: 100dvh !important;
          overscroll-behavior: none !important;
          touch-action: none !important;
        }

        /* El overlay de apertura siempre encima y a pantalla completa */
        .apertura,
        [class*="apertura"] {
          position: fixed !important;
          inset: 0 !important;
          width: 100% !important;
          height: 100dvh !important;
          z-index: 9999 !important;
          overflow: hidden !important;
        }

        /* Motas detrás del contenido para que no tapen textos ni botones */
        .aurora {
          pointer-events: none;
          z-index: 0;
        }
        .mota,
        [class*="mota"],
        .escudo-flotante {
          pointer-events: none;
          z-index: 1 !important;
        }
        main,
        .portada-dorada > *,
        section > *,
        .btn,
        button,
        a.btn {
          position: relative;
          z-index: 5;
        }

        @keyframes luzRojaFrase {
          0%, 100% {
            color: #fff3ee;
            text-shadow:
              0 0 8px rgba(255, 65, 65, 0.55),
              0 0 18px rgba(220, 20, 40, 0.35);
          }
          50% {
            color: #ffd6d6;
            text-shadow:
              0 0 12px rgba(255, 50, 50, 0.95),
              0 0 28px rgba(235, 25, 45, 0.8),
              0 0 44px rgba(160, 10, 25, 0.55);
          }
        }
        .frase-luz-roja {
          max-width: 18ch;
          margin-left: auto;
          margin-right: auto;
          font-size: clamp(1.25rem, 5.4vw, 1.95rem) !important;
          line-height: 1.25;
          animation: luzRojaFrase 2.2s ease-in-out infinite;
        }
        html.calma .frase-luz-roja {
          animation: none;
          text-shadow: 0 0 10px rgba(255, 65, 65, 0.55);
        }

        /* Flujo dorado continuo alrededor de los marcos */
        @keyframes flujoOroBorde {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        @keyframes flujoOroPulso {
          0%, 100% {
            filter: drop-shadow(0 0 6px rgba(217, 190, 130, 0.32));
          }
          50% {
            filter: drop-shadow(0 0 14px rgba(243, 223, 171, 0.62));
          }
        }

        .oro-gradiente-animado {
          background-size: 280% 280% !important;
          animation: flujoOroBorde 6.5s ease-in-out infinite;
        }

        /* Marco grande en arco con dorado animado */
        .portada-dorada {
          position: relative;
          border-radius: 9999px 9999px 1.25rem 1.25rem;
          padding-left: clamp(1.35rem, 6.5vw, 2.25rem) !important;
          padding-right: clamp(1.35rem, 6.5vw, 2.25rem) !important;
          overflow: hidden;
          box-shadow:
            0 0 28px rgba(217, 190, 130, 0.24),
            inset 0 0 36px rgba(217, 190, 130, 0.12);
        }
        .portada-dorada::before {
          content: "";
          position: absolute;
          inset: 0;
          padding: 3px;
          border-radius: inherit;
          pointer-events: none;
          z-index: 20;
          background: linear-gradient(
            120deg,
            #8f6724 0%,
            #fff0c2 18%,
            #c99e48 36%,
            #f3dfab 52%,
            #7d581c 70%,
            #fff3cc 86%,
            #9d742b 100%
          );
          background-size: 280% 280%;
          -webkit-mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          animation: flujoOroBorde 7s linear infinite, flujoOroPulso 3.8s ease-in-out infinite;
        }
        .portada-dorada::after {
          content: "";
          position: absolute;
          inset: 10px;
          border-radius: 9999px 9999px 0.9rem 0.9rem;
          border: 1px solid rgba(243, 223, 171, 0.58);
          pointer-events: none;
          z-index: 20;
        }

        /* Dorado animado en la foto y el arco de Detalles */
        #detalles img,
        #detalles .foto-familia {
          position: relative;
          border-radius: 1.15rem;
          border: 2.5px solid transparent;
          background:
            linear-gradient(#4a0a0f, #4a0a0f) padding-box,
            linear-gradient(
              120deg,
              #8f6724 0%,
              #fff0c2 22%,
              #c99e48 45%,
              #f3dfab 68%,
              #fff3cc 85%,
              #9d742b 100%
            ) border-box;
          background-size: auto, 280% 280%;
          box-shadow:
            0 0 0 1px rgba(243, 223, 171, 0.35),
            0 12px 28px rgba(0, 0, 0, 0.45),
            0 0 18px rgba(217, 190, 130, 0.25);
          animation: flujoOroBorde 7.5s linear infinite;
        }
        #detalles .arco {
          position: relative;
          border-radius: 9999px 9999px 1.1rem 1.1rem;
          overflow: hidden;
          box-shadow:
            0 0 24px rgba(217, 190, 130, 0.2),
            inset 0 0 24px rgba(217, 190, 130, 0.1);
        }
        #detalles .arco::before {
          content: "";
          position: absolute;
          inset: 0;
          padding: 2.5px;
          border-radius: inherit;
          pointer-events: none;
          z-index: 15;
          background: linear-gradient(
            120deg,
            #9d742b 0%,
            #fff0c2 20%,
            #c99e48 44%,
            #f3dfab 66%,
            #fff3cc 84%,
            #8f6724 100%
          );
          background-size: 280% 280%;
          -webkit-mask:
            linear-gradient(#000 0 0) content-box,
            linear-gradient(#000 0 0);
          -webkit-mask-composite: xor;
          mask-composite: exclude;
          animation: flujoOroBorde 7s linear infinite, flujoOroPulso 4s ease-in-out infinite;
        }
        #detalles .arco > div {
          border-color: rgba(217, 190, 130, 0.45) !important;
        }
        #detalles .arco dt {
          color: #ebd092;
        }
        #detalles .btn {
          border-color: rgba(243, 223, 171, 0.7);
          box-shadow: 0 0 14px rgba(217, 190, 130, 0.18);
        }

        /* Dorado animado en tarjetas, mapa y RSVP */
        .marco-oro-card {
          position: relative;
          border: 2px solid transparent !important;
          background:
            linear-gradient(rgba(58, 7, 11, 0.88), rgba(58, 7, 11, 0.88)) padding-box,
            linear-gradient(
              120deg,
              #9d742b 0%,
              #fff0c2 20%,
              #c99e48 45%,
              #f3dfab 70%,
              #fff3cc 86%,
              #8f6724 100%
            ) border-box !important;
          background-size: auto, 280% 280% !important;
          box-shadow:
            0 12px 28px rgba(0, 0, 0, 0.42),
            0 0 18px rgba(217, 190, 130, 0.24) !important;
          animation: flujoOroBorde 7.5s linear infinite;
        }
        .mapa-oro {
          border-radius: 1rem;
          border: 2.5px solid transparent;
          background:
            linear-gradient(#4a0a0f, #4a0a0f) padding-box,
            linear-gradient(
              120deg,
              #8f6724 0%,
              #fff0c2 22%,
              #c99e48 45%,
              #f3dfab 68%,
              #fff3cc 85%,
              #9d742b 100%
            ) border-box;
          background-size: auto, 280% 280%;
          box-shadow:
            0 10px 26px rgba(0, 0, 0, 0.45),
            0 0 18px rgba(217, 190, 130, 0.25);
          animation: flujoOroBorde 7.5s linear infinite;
        }
        #mapa .btn {
          border-color: rgba(243, 223, 171, 0.75);
          box-shadow: 0 0 14px rgba(217, 190, 130, 0.2);
        }
        #rsvp form,
        #rsvp > div > div {
          position: relative;
          border: 2px solid transparent;
          background:
            linear-gradient(rgba(58, 7, 11, 0.9), rgba(58, 7, 11, 0.9)) padding-box,
            linear-gradient(
              120deg,
              #9d742b 0%,
              #fff0c2 20%,
              #c99e48 45%,
              #f3dfab 70%,
              #fff3cc 86%,
              #8f6724 100%
            ) border-box;
          background-size: auto, 280% 280%;
          box-shadow:
            0 14px 32px rgba(0, 0, 0, 0.45),
            0 0 20px rgba(217, 190, 130, 0.25);
          animation: flujoOroBorde 7.5s linear infinite;
        }

        .texto-oro-suave {
          color: #f6e7be;
          text-shadow:
            0 1px 2px rgba(0, 0, 0, 0.7),
            0 0 16px rgba(217, 190, 130, 0.42);
        }
        .kicker-oro {
          color: #ebd092;
          text-shadow: 0 1px 2px rgba(0, 0, 0, 0.65);
        }
        .btn-oro-vivo {
          width: 100%;
          max-width: 21rem;
          margin-left: auto;
          margin-right: auto;
          white-space: nowrap;
          font-size: clamp(0.82rem, 3.6vw, 0.98rem);
          background: linear-gradient(120deg, #c99e48 0%, #fff0c2 28%, #f3dfab 50%, #b98b34 76%, #fff3cc 100%);
          background-size: 260% 260%;
          color: #3a070b;
          border: 1px solid #f7e8c0;
          box-shadow:
            0 6px 20px rgba(0, 0, 0, 0.35),
            0 0 18px rgba(217, 190, 130, 0.38);
          animation: flujoOroBorde 6.5s ease-in-out infinite;
        }

        html.calma .portada-dorada::before,
        html.calma #detalles img,
        html.calma #detalles .foto-familia,
        html.calma #detalles .arco::before,
        html.calma .marco-oro-card,
        html.calma .mapa-oro,
        html.calma #rsvp form,
        html.calma #rsvp > div > div,
        html.calma .btn-oro-vivo {
          animation: none;
        }
      `}</style>
      <audio
        ref={audio}
        src={C.musica}
        loop
        onLoadedMetadata={() => {
          if (audio.current) audio.current.volume = VOLUMEN_MUSICA;
        }}
        onPlay={() => setSonando(true)}
        onPause={() => setSonando(false)}
      />
      <div className="aurora" />
      <Apertura onAbrir={abrir} />
      {abierto && Array.from({ length: 22 }, (_, i) => (
        <i key={i} className="mota" style={{ left: `${(i * 47) % 100}%`, animationDuration: `${9 + (i % 7) * 2}s`, animationDelay: `${(i % 9) * 0.8}s` }} />
      ))}

      <main className="mx-auto max-w-md px-3 pb-10" inert={abierto ? undefined : ""}>
        <Seccion fondo={C.fondos.portada} className="portada portada-dorada min-h-svh flex flex-col justify-center">
          <p className="frase-luz-roja italic leading-snug tracking-wide">
            Te invito a mis 50 años
          </p>
          {invitado && <p className="italic text-suave mt-2">Para {invitado}</p>}
          <FotoHero visible={abierto} />
          <h1 className="brillo texto-oro-suave text-[clamp(2.5rem,13.5vw,3.75rem)] leading-tight italic">{C.apodo}</h1>
          <p className="kicker kicker-oro mt-3">{C.nombre}</p>
          <p className="frase my-4 italic text-suave">{C.frase}</p>
          <a href="#rsvp" className="btn btn-oro-vivo">Confirmar asistencia</a>
        </Seccion>

        <Seccion id="detalles" titulo="Detalles de la noche" fondo={C.fondos.detalles}>
          <dl className="arco">
            {detalles.map(([t, v]) => <div key={t} className="border-b border-oro/30 py-4"><dt className="kicker">{t}</dt><dd>{v}</dd></div>)}
          </dl>
          <button className="btn" onClick={agregarCalendario}>Agregar al calendario</button>
        </Seccion>

        <Seccion titulo="El programa">
          <div className="marco-oro-card rounded-2xl px-6 py-7 backdrop-blur-[2px]">
            <ol className="relative ml-2 border-l border-oro/70 text-left">
              {C.programa.map(([h, t], idx) => (
                <li
                  key={h}
                  className={`relative pl-6 ${idx === C.programa.length - 1 ? "" : "pb-6"}`}
                >
                  <span
                    aria-hidden="true"
                    className="absolute -left-[5px] top-1.5 size-2.5 rounded-full border border-fondo bg-oro shadow"
                  />
                  <b className="block text-xs uppercase tracking-[0.18em] text-[#ebd092]">{h}</b>
                  <span className="mt-0.5 block text-base text-crema">{t}</span>
                </li>
              ))}
            </ol>
          </div>
        </Seccion>

        <Seccion titulo="Cuenta regresiva"><Cuenta /></Seccion>

        <Seccion id="mapa" titulo={C.local}>
          <iframe title="Mapa" className="mapa-oro block h-52 w-full" src={`https://www.google.com/maps?q=${lugar}&z=17&output=embed`} />
          <a className="btn btn-oro-vivo" target="_blank" rel="noopener" href={comoLlegar}>Cómo llegar</a>
          <button className="btn" onClick={() => navigator.clipboard.writeText(C.mapaLink || C.direccion).then(() => setCopiado(true))}>{copiado ? "Copiado" : "Copiar ubicación"}</button>
        </Seccion>

        <Seccion titulo="Recuerdos" fondo={C.fondos.album}><Mazo /></Seccion>
        <Seccion id="rsvp" titulo="¿Nos acompañas?" fondo={C.fondos.rsvp}><Rsvp invitado={invitado} pases={url.get("pases")} /></Seccion>
      </main>
    </>
  );
}