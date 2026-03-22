const db = require('./backend/src/config/database');
const angelina = db.prepare("SELECT id, arete FROM cerda WHERE nombre LIKE '%Angelina%'").get();
if (angelina) {
    const gestaciones = db.prepare("SELECT id, estado, date(fecha_parto_programada) as g_parto FROM gestacion WHERE cerda_id = ?").all(angelina.id);
    const pariciones = db.prepare("SELECT id, date(fecha_parto) as p_parto FROM paricion WHERE cerda_id = ?").all(angelina.id);
    console.log("Cerda:", angelina);
    console.log("Gestaciones:", gestaciones);
    console.log("Pariciones:", pariciones);
} else {
    console.log("No Angelina found");
}
process.exit(0);
