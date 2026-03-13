// Stores active voting sessions
// Key: Channel ID, Value: { voters: Set<UserId>, target: Number, messageId: String }
const activeVotes = new Map();
module.exports = activeVotes;