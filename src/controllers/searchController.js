const { getSearchResults } = require("../services/searchService");

async function search(req, res) {
  const query = req.query.q;

  if (!query) {
    return res.status(400).json({ error: "Query required" });
  }

  const results = await getSearchResults(query);

  res.json({ results });
}

module.exports = { search };