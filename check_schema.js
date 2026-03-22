const db = require('./backend/src/config/database');
const schema = db.prepare("PRAGMA table_info(paricion)").all();
console.log(JSON.stringify(schema, null, 2));
process.exit(0);
