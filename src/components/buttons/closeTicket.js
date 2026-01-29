const { EmbedBuilder } = require('discord.js');
const Ticket = require('../../models/Ticket');
const Guild = require('../../models/Guild');

module.exports = {
    customId: 'close_ticket',
    
    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        const ticketData = await Ticket.findOne({ channelId: interaction.channel.id });
        
        if (!ticketData) return interaction.reply({ content: '❌ Not a ticket channel!', ephemeral: true });
        
        ticketData.status = 'closed';
        ticketData.closedAt = new Date();
        await ticketData.save();

        const closedCat = await interaction.guild.channels.fetch(guildData.tickets.closedCategory);
        await interaction.channel.setParent(closedCat);
        await interaction.channel.permissionOverwrites.edit(ticketData.userId, { ViewChannel: false });
        
        const embed = new EmbedBuilder()
            .setTitle('🔒 Ticket Closed')
            .setDescription(`Closed by ${interaction.user}`)
            .setColor(0x808080);
            
        await interaction.reply({ embeds: [embed] });
    }
};