const { Schema, model } = require('mongoose');

const infractionSchema = new Schema({
    caseId: { type: String, required: true, unique: true },
    targetId: { type: String, required: true },
    staffId: { type: String, required: true },
    reason: { type: String, required: true },
    punishment: { type: String, required: true },
    notes: { type: String },
    expiresAt: { type: Date },
    createdAt: { type: Date, default: Date.now }
});

module.exports = model('Infraction', infractionSchema);