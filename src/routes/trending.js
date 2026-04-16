const express = require("express");
const router = express.Router();
const { sendCommand } = require("../services/redisClient");

router.get("/", async (req, res) => {
  try {
    // Get all keys matching "trend:*"
    const keysResponse = await sendCommand("KEYS trend:*");

    if (keysResponse === "(empty)" || keysResponse === "(error) timeout") {
      return res.json([]);
    }

    const keys = keysResponse.split("\n").filter((k) => k.trim());
    const result = [];

    for (let key of keys) {
      const count = await sendCommand(`GET ${key.trim()}`);

      if (count !== "(null)" && count !== "(error) timeout") {
        const parsed = parseInt(count);
        if (!isNaN(parsed)) {
          // Extract query name from "trend:queryname"
          const query = key.trim().replace("trend:", "");
          result.push({ query, count: parsed });
        }
      }
    }

    // Sort by count descending
    result.sort((a, b) => b.count - a.count);

    res.json(result);
  } catch (err) {
    console.error("Trending error:", err.message);
    res.status(500).json({ error: "Failed to fetch trending data" });
  }
});

module.exports = router;