import { CONFIG as C } from "../config";

export function agregarCalendario() {
  const f = (ms) => new Date(ms).toISOString().replace(/[-:]|\.\d{3}/g, "");
  const inicio = Date.parse(C.fechaISO);
  const ics = ["BEGIN:VCALENDAR", "VERSION:2.0", "PRODID:-//pocho//ES", "BEGIN:VEVENT", "UID:pocho50@invitacion",
    `DTSTAMP:${f(Date.now())}`, `DTSTART:${f(inicio)}`, `DTEND:${f(inicio + 5 * 36e5)}`,
    `SUMMARY:Los ${C.edad} de ${C.apodo}`, `LOCATION:${C.local} - ${C.direccion.replace(/,/g, "\\,")}`,
    "END:VEVENT", "END:VCALENDAR"].join("\r\n");
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([ics], { type: "text/calendar" }));
  a.download = "fiesta.ics";
  a.click();
}
