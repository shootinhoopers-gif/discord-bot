const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    guildId: String,
    channelId: { type: String, unique: true },
    userId: String,
    ticketNumber: Number,
    status: { type: String, enum: ['open', 'closed', 'paid'], default: 'open' },
    createdAt: { type: Date, default: Date.now },
    closedAt: Date,
    paidAt: Date,
    claimedBy: String,
    messages: [{
        author: String,
        content: String,
        timestamp: Date,
        attachments: [String]
    }]
});

module.exports = mongoose.model('Ticket', ticketSchema);