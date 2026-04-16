const { sendCommand } = require("./redisClient");
const Search = require("../models/searchModel");

async function getSearchResults(query) {
  const cacheKey = `search:${query}`;

  // Publish trending event — must await to prevent response interleaving
  // on the shared TCP connection
  await sendCommand(`PUBLISH trending ${query}`);

  const cached = await sendCommand(`GET ${cacheKey}`);

  if (cached !== "(null)" && !cached.startsWith("(error)")) {
    console.log("Cache HIT");
    return cached.split("|");
  }

  console.log("Cache MISS");

  const results = await Search.find({
    title: { $regex: query, $options: "i" },
  });

  const titles = results.map((item) => item.title);

  if (titles.length > 0) {
    await sendCommand(`SET ${cacheKey} ${titles.join("|")} EX 60`);
  }

  return titles;
}

module.exports = { getSearchResults };