function doPost(e) {
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet();
    const hoja = ss.getSheets()[0];

    // Crea encabezados automáticamente la primera vez
    if (hoja.getLastRow() === 0) {
      hoja.appendRow(["Fecha", "ID", "Nombre", "Asiste", "Personas", "Comentario"]);
    }

    const datos = JSON.parse(e.postData.contents || "{}");
    const id = String(datos.id || "").trim();
    const nombre = String(datos.nombre || "").trim();
    const asiste = datos.asiste === "si" ? "Sí, asistiré" : "No podré";
    const personas = Number(datos.personas) || 1;
    const mensaje = String(datos.mensaje || "").trim();
    const fecha = new Date().toLocaleString("es-PE", { timeZone: "America/Lima" });

    // Si ya existe ese ID, actualiza la fila en vez de duplicarla
    const filas = hoja.getDataRange().getValues();
    for (let i = 1; i < filas.length; i++) {
      if (id && String(filas[i][1]) === id) {
        hoja.getRange(i + 1, 1, 1, 6).setValues([[fecha, id, nombre, asiste, personas, mensaje]]);
        return respuesta({ ok: true, actualizado: true });
      }
    }

    hoja.appendRow([fecha, id, nombre, asiste, personas, mensaje]);
    return respuesta({ ok: true });
  } catch (err) {
    return respuesta({ ok: false, error: String(err) });
  }
}

function respuesta(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}