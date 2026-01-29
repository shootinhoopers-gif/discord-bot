const { EmbedBuilder } = require('discord.js');
const Ticket = require('../../models/Ticket');
const Guild = require('../../models/Guild');

module.exports = {
    customId: 'mark_paid',
    
    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        const ticketData = await Ticket.findOne({ channelId: interaction.channel.id });
        
        if (!ticketData) return interaction.reply({ content: '❌ Not a ticket channel!', ephemeral: true });
        
        if (ticketData.status === 'paid') {
            return interaction.reply({ content: '❌ Already marked as paid!', ephemeral: true });
        }
        
        ticketData.status = 'paid';
        ticketData.paidAt = new Date();
        await ticketData.save();

        const paidCat = await interaction.guild.channels.fetch(guildData.tickets.paidCategory);
        await interaction.channel.setParent(paidCat);
        
        const embed = new EmbedBuilder()
            .setTitle('💰 Payment Received')
            .setDescription(`Marked as paid by ${interaction.user}\n\n**Status:** ✅ PAID\n**Date:** <t:${Math.floor(Date.now() / 1000)}:F>`)
            .setColor(0x00FF00);
            
        await interaction.reply({ embeds: [embed] });
    }
};