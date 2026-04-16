const LRUCache = require("./lru");
const { appendCommand } = require("./persistence");

class Store {
  constructor() {
    this.cache = new LRUCache(100); // reasonable limit for search engine use
    this.expiry = new Map();
    this.data = new Map();

    // TTL cleanup — active sweep every 5 seconds
    setInterval(() => {
      const now = Date.now();

      for (let [key, expireAt] of this.expiry.entries()) {
        if (now > expireAt) {
          this.data.delete(key);
          this.cache.map.delete(key);
          this.expiry.delete(key);
        }
      }
    }, 5000);
  }

  set(key, value, ttl, fromLoad = false) {
    if (!key || value === undefined) return "ERROR";

    if (!fromLoad) {
      let cmd = `SET ${key} ${value}`;
      if (ttl) cmd += ` EX ${ttl}`;
      appendCommand(cmd);
    }

    // Store actual value
    this.data.set(key, value);

    // Track usage in LRU
    this.cache.set(key, true);

    if (ttl) {
      this.expiry.set(key, Date.now() + ttl * 1000);
    } else {
      this.expiry.delete(key);
    }

    return "OK";
  }

  get(key) {
    if (!this.data.has(key)) return "(null)";

    const expireAt = this.expiry.get(key);

    if (expireAt && Date.now() > expireAt) {
      this.data.delete(key);
      this.cache.map.delete(key);
      this.expiry.delete(key);
      return "(null)";
    }

    // Update LRU
    this.cache.get(key);

    return this.data.get(key);
  }

  del(key, fromLoad = false) {
    if (!this.data.has(key)) return 0;

    if (!fromLoad) {
      appendCommand(`DEL ${key}`);
    }

    this.data.delete(key);
    this.expiry.delete(key);

    const node = this.cache.map.get(key);
    if (node) {
      this.cache.removeNode(node);
      this.cache.map.delete(key);
    }

    return 1;
  }

  // Return all keys matching a pattern (supports "prefix*")
  keys(pattern) {
    const allKeys = [...this.data.keys()];

    if (!pattern || pattern === "*") return allKeys;

    // Simple prefix matching: "trend:*" → keys starting with "trend:"
    if (pattern.endsWith("*")) {
      const prefix = pattern.slice(0, -1);
      return allKeys.filter((k) => k.startsWith(prefix));
    }

    return allKeys.filter((k) => k === pattern);
  }
}

module.exports = new Store();
