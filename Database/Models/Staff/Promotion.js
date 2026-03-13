const mongoose = require('mongoose');

const PromotionSchema = new mongoose.Schema({
    caseId: { type: String, required: true, unique: true },
    targetId: { type: String, required: true },
    staffId: { type: String, required: true },
    reason: { type: String, required: true },
    rankName: { type: String, required: true },
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Promotion', PromotionSchema);