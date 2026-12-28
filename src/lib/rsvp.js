// Capa de datos: guardado local y envío de respuestas.
export const RSVP = (() => {
  const CLAVE = "invitacion-rsvp";

  function leer() {
    try { return JSON.parse(localStorage.getItem(CLAVE)); } catch { return null; }
  }

  async function enviar(datos, url) {
    // El mismo id permite actualizar la fila en vez de duplicarla.
    const id = leer()?.id ?? Date.now().toString(36) + Math.random().toString(36).slice(2);
    const registro = { ...datos, id };
    if (url) {
      // Sin cabeceras: evita la petición previa CORS que Apps Script no admite.
      const res = await fetch(url, { method: "POST", body: JSON.stringify(registro) });
      if (!res.ok || !(await res.json()).ok) throw new Error("No se guardó");
    }
    try { localStorage.setItem(CLAVE, JSON.stringify(registro)); } catch {}
  }

  return { leer, enviar };
})();
