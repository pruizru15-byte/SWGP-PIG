const db = require('./backend/src/config/database');
const schema = db.prepare("PRAGMA table_info(cochinito)").all();
console.log(JSON.stringify(schema.slice(0, 10), null, 2));
process.exit(0);
