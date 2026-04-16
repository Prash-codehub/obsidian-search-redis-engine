const net = require("net");
const parseCommand = require("../parser/parser");
const store = require("../core/store");
const pubsub = require("../core/pubsub");

function startServer(port = 6380) {
  const server = net.createServer((socket) => {
    console.log("Client connected");

    socket.on("data", (data) => {
      const message = data.toString().trim();
      const parsed = parseCommand(message);

      let response;

      switch (parsed.command) {
        case "SET":
          response = store.set(parsed.key, parsed.value, parsed.ttl);
          break;

        case "GET":
          response = store.get(parsed.key);
          break;

        case "DEL":
          response = store.del(parsed.key);
          break;

        case "KEYS":
          const keys = store.keys(parsed.pattern);
          response = keys.length > 0 ? keys.join("\n") : "(empty)";
          break;

        case "SUBSCRIBE":
          pubsub.subscribe(parsed.channel, socket);
          response = `Subscribed to ${parsed.channel}`;
          break;

        case "PUBLISH":
          const count = pubsub.publish(parsed.channel, parsed.message);
          response = `Delivered to ${count} subscribers`;
          break;

        default:
          response = "ERROR: Unknown command";
      }

      socket.write(response + "\n");
    });

    socket.on("end", () => {
      console.log("Client disconnected");

      // Remove socket from all pub/sub channels
      for (let [channel, subscribers] of pubsub.channels.entries()) {
        subscribers.delete(socket);
      }
    });

    socket.on("error", (err) => {
      console.error("Socket error:", err.message);
    });
  });

  server.listen(port, () => {
    console.log(`TCP Server running on port ${port}`);
  });

  return server;
}

module.exports = startServer;
