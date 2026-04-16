const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '../../../data/appendonly.aof');

// Ensure the data directory exists
const dataDir = path.dirname(filePath);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

function appendCommand(command) {
  console.log("AOF WRITE:", command);
  fs.appendFileSync(filePath, command + '\n');
}

function loadFromFile(store, parseCommand) {
  if (!fs.existsSync(filePath)) return;

  const data = fs.readFileSync(filePath, 'utf-8');
  const lines = data.split('\n');

  for (let line of lines) {
    if (!line.trim()) continue;

    const parsed = parseCommand(line);

    if (parsed.command === "SET") {
      store.set(parsed.key, parsed.value, parsed.ttl, true);
    }

    if (parsed.command === "DEL") {
      store.del(parsed.key, true);
    }
  }

  console.log(`AOF: Replayed ${lines.filter(l => l.trim()).length} commands`);
}

module.exports = { appendCommand, loadFromFile };
