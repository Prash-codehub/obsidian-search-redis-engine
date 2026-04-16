const net = require("net");

// Subscriber connection — stays open for receiving pub/sub messages
const subClient = new net.Socket();

// Command connection — separate socket for SET/GET commands
const cmdClient = new net.Socket();

let cmdConnected = false;
const cmdPending = [];

// --- Command client ---
cmdClient.connect(6380, "127.0.0.1", () => {
  console.log("[Trending] Command client connected");
  cmdConnected = true;
});

cmdClient.on("data", (data) => {
  const response = data.toString().trim();
  if (cmdPending.length > 0) {
    const cb = cmdPending.shift();
    cb(response);
  }
});

cmdClient.on("error", (err) => {
  console.error("[Trending] Command client error:", err.message);
});

function send(cmd) {
  return new Promise((resolve) => {
    if (!cmdConnected) {
      cmdClient.once("connect", () => {
        cmdClient.write(cmd + "\n");
        cmdPending.push(resolve);
      });
    } else {
      cmdClient.write(cmd + "\n");
      cmdPending.push(resolve);
    }

    // Timeout safety
    setTimeout(() => {
      const idx = cmdPending.indexOf(resolve);
      if (idx !== -1) {
        cmdPending.splice(idx, 1);
        resolve("(error) timeout");
      }
    }, 3000);
  });
}

// --- Subscriber client ---
subClient.connect(6380, "127.0.0.1", () => {
  console.log("[Trending] Subscriber connected");
  subClient.write("SUBSCRIBE trending\n");
});

subClient.on("data", async (data) => {
  const messages = data.toString().split("\n");

  for (let msg of messages) {
    const message = msg.trim();
    if (!message) continue;

    console.log("[Trending] RAW:", message);

    // Server sends: "Subscribed to trending" or "Delivered to X subscribers"
    if (message.startsWith("Subscribed") || message.startsWith("Delivered")) {
      continue;
    }

    // Server pub/sub format: "MESSAGE <channel> <content>"
    if (message.startsWith("MESSAGE")) {
      const parts = message.split(" ");
      // parts[0] = "MESSAGE", parts[1] = channel, parts[2+] = payload
      const channel = parts[1];
      const query = parts.slice(2).join(" ").trim();

      if (channel !== "trending" || !query) continue;

      const key = `trend:${query}`;

      const current = await send(`GET ${key}`);
      const count = current === "(null)" ? 0 : parseInt(current);

      if (isNaN(count)) continue;

      await send(`SET ${key} ${count + 1}`);

      console.log(`[Trending] Updated ${key} → ${count + 1}`);
    }
  }
});

subClient.on("error", (err) => {
  console.error("[Trending] Subscriber error:", err.message);
});