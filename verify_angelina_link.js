const db = require('./backend/src/config/database');
const query = `
    SELECT g.*, 
           c.arete as cerda_arete, c.nombre as cerda_nombre, c.numero_partos as cerda_numero_partos_total,
           p.arete as padrillo_arete,
           pa.id as paricion_id, pa.lechones_vivos, pa.fecha_parto as fecha_parto_real
    FROM gestacion g
    JOIN cerda c ON g.cerda_id = c.id
    LEFT JOIN padrillo p ON g.padrillo_id = p.id
    LEFT JOIN paricion pa ON g.id = pa.gestacion_id
    WHERE c.nombre LIKE '%Angelina%'
`;
const data = db.prepare(query).all();
console.log(JSON.stringify(data, null, 2));
process.exit(0);
