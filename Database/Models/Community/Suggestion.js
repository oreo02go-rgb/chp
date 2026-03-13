const mongoose = require("mongoose");

const schema = new mongoose.Schema({
  guildId: String,
  messageId: String,
  channelId: String,
  authorId: String,
  content: String,
  suggestionId: Number,
  status: { type: String, default: "Pending" }, 
  upvoters: { type: [String], default: [] },
  downvoters: { type: [String], default: [] },
  createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Suggestion", schema);