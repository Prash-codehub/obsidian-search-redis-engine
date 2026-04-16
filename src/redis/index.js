const startServer = require('./server/tcpServer');
const store = require('./core/store');
const parseCommand = require('./parser/parser');
const { loadFromFile } = require('./core/persistence');

function startRedis(port = 6380) {
  // Load previous data from AOF
  loadFromFile(store, parseCommand);

  // Start TCP server
  return startServer(port);
}

// If run directly: node src/redis/index.js
if (require.main === module) {
  startRedis(6380);
}

module.exports = startRedis;
