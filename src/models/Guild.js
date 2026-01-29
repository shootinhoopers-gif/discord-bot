const mongoose = require('mongoose');

const guildSchema = new mongoose.Schema({
    guildId: { type: String, required: true, unique: true },
    guildName: String,
    ownerId: String,
    authorized: { type: Boolean, default: false },
    
    tickets: {
        enabled: { type: Boolean, default: false },
        openCategory: String,
        closedCategory: String,
        paidCategory: String,
        transcriptChannel: String,
        supportRoles: [String],
        ticketCounter: { type: Number, default: 0 }
    },
    
    vouches: {
        enabled: { type: Boolean, default: false },
        vouchChannel: String,
        requiredRole: String
    },
    
    counter: {
        enabled: { type: Boolean, default: false },
        channelId: String,
        format: { type: String, default: '📊 Members: {count}' }
    },
    
    verification: {
        enabled: { type: Boolean, default: false },
        rulesChannel: String,
        verifiedRole: String,
        rulesMessageId: String
    },
    
    moderation: {
        logChannel: String,
        muteRole: String
    },
    
    macros: [{
        name: String,
        title: String,
        description: String,
        color: String,
        fields: [{ name: String, value: String, inline: Boolean }],
        image: String,
        thumbnail: String,
        footer: String
    }]
}, { timestamps: true });

module.exports = mongoose.model('Guild', guildSchema);