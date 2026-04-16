class PubSub {
  constructor() {
    this.channels = new Map(); // channel → Set of sockets
  }

  subscribe(channel, socket) {
    if (!this.channels.has(channel)) {
      this.channels.set(channel, new Set());
    }

    this.channels.get(channel).add(socket);
  }

  publish(channel, message) {
    const subscribers = this.channels.get(channel);

    if (!subscribers) return 0;

    for (let socket of subscribers) {
      socket.write(`MESSAGE ${channel} ${message}\n`);
    }

    return subscribers.size;
  }

  unsubscribe(channel, socket) {
    if (!this.channels.has(channel)) return;

    this.channels.get(channel).delete(socket);
  }
}

module.exports = new PubSub();
