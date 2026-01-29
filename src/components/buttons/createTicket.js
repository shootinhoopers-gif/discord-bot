const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, ChannelType, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const Guild = require('../../models/Guild');
const Ticket = require('../../models/Ticket');

module.exports = {
    customId: 'create_ticket',
    
    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData?.tickets?.enabled) {
            return interaction.reply({ content: '❌ Ticket system not enabled!', ephemeral: true });
        }

        const existingTicket = await Ticket.findOne({ 
            guildId: interaction.guild.id, 
            userId: interaction.user.id,
            status: 'open'
        });
        
        if (existingTicket) {
            return interaction.reply({ 
                content: `❌ You already have an open ticket: <#${existingTicket.channelId}>`, 
                ephemeral: true 
            });
        }

        const modal = new ModalBuilder()
            .setCustomId('ticket_reason_modal')
            .setTitle('Create Ticket');

        const reasonInput = new TextInputBuilder()
            .setCustomId('ticket_reason')
            .setLabel('What do you need help with?')
            .setStyle(TextInputStyle.Paragraph)
            .setRequired(true)
            .setMaxLength(1000);

        modal.addComponents(new ActionRowBuilder().addComponents(reasonInput));
        await interaction.showModal(modal);
    }
};