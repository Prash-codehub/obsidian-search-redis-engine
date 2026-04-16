const mongoose = require("mongoose");

const searchSchema = new mongoose.Schema({
  title: String
});

module.exports = mongoose.model("Search", searchSchema);