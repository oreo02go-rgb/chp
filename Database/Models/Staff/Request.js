const mongoose = require('mongoose');

const RequestSchema = new mongoose.Schema({
    requestId: { type: String, required: true },
    staffId: { type: String, required: true },
    reason: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true },
    responders: { type: [String], default: [] },
    expiresAt: { type: Date, required: true }
});

module.exports = mongoose.model('Request', RequestSchema);