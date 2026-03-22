const Database = require('better-sqlite3');
const db = new Database('database/swgp.db', { fileMustExist: true });

try {
  const users = db.prepare("SELECT * FROM usuario").all();
  console.log("\nUsuarios actuales:");
  console.dir(users, { maxArrayLength: null });
} catch (e) {
  console.log("\nNo se pudo leer la tabla usuario:", e.message);
}

db.close();
