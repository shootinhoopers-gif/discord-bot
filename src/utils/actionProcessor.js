const mongoose = require('mongoose');
const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Guild = require('./models/Guild');

class ActionProcessor {
    constructor(client) {
        this.client = client;
        this.startPolling();
    }
    
    startPolling() {
        setInterval(() => this.processActions(), 5000);
        console.log('✅ Action processor started');
    }
    
    async processActions() {
        try {
            const pendingActions = await mongoose.connection.collection('pending_actions')
                .find({})
                .limit(10)
                .toArray();
            
            for (const action of pendingActions) {
                try {
                    await this.executeAction(action);
                    await mongoose.connection.collection('pending_actions').deleteOne({ _id: action._id });
                } catch (err) {
                    console.error(`Failed to execute action ${action._id}:`, err.message);
                    await mongoose.connection.collection('pending_actions').updateOne(
                        { _id: action._id },
                        { $set: { error: err.message, failedAt: new Date() } }
                    );
                }
            }
        } catch (err) {
            console.error('Action polling error:', err);
        }
    }
    
    async executeAction(action) {
        switch(action.type) {
            case 'send_macro':
                await this.sendMacro(action);
                break;
            case 'create_ticket_panel':
                await this.createTicketPanel(action);
                break;
            default:
                console.warn('Unknown action type:', action.type);
        }
    }
    
    async sendMacro(action) {
        const { guildId, channelId, macro } = action;
        
        const guild = await this.client.guilds.fetch(guildId);
        const channel = await guild.channels.fetch(channelId);
        
        const embed = new EmbedBuilder()
            .setTitle(macro.title)
            .setDescription(macro.description)
            .setColor(macro.color || '#5865F2')
            .setTimestamp();
        
        if (macro.fields && macro.fields.length > 0) {
            embed.addFields(macro.fields.map(f => ({
                name: f.name,
                value: f.value,
                inline: f.inline || false
            })));
        }
        
        if (macro.footer) embed.setFooter({ text: macro.footer });
        if (macro.image) embed.setImage(macro.image);
        if (macro.thumbnail) embed.setThumbnail(macro.thumbnail);
        
        await channel.send({ embeds: [embed] });
        console.log(`✅ Macro "${macro.name}" sent to ${channel.name}`);
    }
    
    async createTicketPanel(action) {
        const { guildId, channelId, config } = action;
        
        const guild = await this.client.guilds.fetch(guildId);
        const channel = await guild.channels.fetch(channelId);
        
        const embed = new EmbedBuilder()
            .setTitle(config.title)
            .setDescription(config.description)
            .setColor(config.color || '#5865F2')
            .setFooter({ text: 'Click below to create a ticket' });
        
        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('create_ticket')
                    .setLabel('🎫 Create Ticket')
                    .setStyle(ButtonStyle.Primary)
            );
        
        await channel.send({ embeds: [embed], components: [row] });
        console.log(`✅ Ticket panel created in ${channel.name}`);
    }
}

module.exports = ActionProcessor;