const fs = require('fs');
const path = require('path');

// Versão deve coincidir com a dependência sql.js do jeep-sqlite (1.11.x)
const source = path.join(__dirname, '..', 'node_modules', 'sql.js', 'dist', 'sql-wasm.wasm');
const targetDir = path.join(__dirname, '..', 'src', 'assets');
const target = path.join(targetDir, 'sql-wasm.wasm');

if (!fs.existsSync(source)) {
  console.warn('sql-wasm.wasm não encontrado em node_modules/sql.js');
  process.exit(0);
}

fs.mkdirSync(targetDir, { recursive: true });
fs.copyFileSync(source, target);
console.log('sql-wasm.wasm copiado para src/assets');
