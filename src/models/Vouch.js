const mongoose = require('mongoose');

const vouchSchema = new mongoose.Schema({
    guildId: String,
    customerId: String,
    adminId: String,
    service: String,
    rating: { type: Number, min: 1, max: 5 },
    comment: String,
    createdAt: { type: Date, default: Date.now },
    messageId: String,
    status: { type: String, enum: ['pending', 'completed'], default: 'pending' }
});

module.exports = mongoose.model('Vouch', vouchSchema);