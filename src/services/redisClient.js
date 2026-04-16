const net = require("net");

let client = null;
let connected = false;
let pendingCallbacks = [];

function getConnection() {
  if (client && connected) return client;

  client = new net.Socket();

  client.connect(6380, "127.0.0.1", () => {
    connected = true;
    console.log("Redis client connected (persistent)");
  });

  client.on("data", (data) => {
    const response = data.toString().trim();
    if (pendingCallbacks.length > 0) {
      const cb = pendingCallbacks.shift();
      cb(response);
    }
  });

  client.on("error", (err) => {
    console.error("Redis client error:", err.message);
    connected = false;
  });

  client.on("close", () => {
    connected = false;
    console.log("Redis client disconnected, reconnecting in 1s...");
    setTimeout(() => {
      client = null;
      getConnection();
    }, 1000);
  });

  return client;
}

function sendCommand(cmd) {
  return new Promise((resolve) => {
    const conn = getConnection();

    if (!connected) {
      // Wait for connection, then send
      conn.once("connect", () => {
        conn.write(cmd + "\n");
        pendingCallbacks.push(resolve);
      });
    } else {
      conn.write(cmd + "\n");
      pendingCallbacks.push(resolve);
    }

    // Timeout safety — resolve with error after 3 seconds
    setTimeout(() => {
      const idx = pendingCallbacks.indexOf(resolve);
      if (idx !== -1) {
        pendingCallbacks.splice(idx, 1);
        resolve("(error) timeout");
      }
    }, 3000);
  });
}

// Initialize connection eagerly
getConnection();

module.exports = { sendCommand };