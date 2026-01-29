const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType } = require('discord.js');
const Guild = require('../models/Guild');
const Ticket = require('../models/Ticket');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('ticket')
        .setDescription('Ticket management')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageChannels)
        .addSubcommand(sub =>
            sub.setName('panel')
                .setDescription('Send ticket panel embed')
                .addStringOption(opt => opt.setName('title').setDescription('Panel title').setRequired(true))
                .addStringOption(opt => opt.setName('description').setDescription('Panel description').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('close')
                .setDescription('Close current ticket')
                .addStringOption(opt => opt.setName('reason').setDescription('Close reason'))
        )
        .addSubcommand(sub =>
            sub.setName('delete')
                .setDescription('Delete current ticket')
        )
        .addSubcommand(sub =>
            sub.setName('paid')
                .setDescription('Mark ticket as paid and move to paid category')
        )
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Add user to ticket')
                .addUserOption(opt => opt.setName('user').setDescription('User to add').setRequired(true))
        ),

    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData?.tickets?.enabled) {
            return interaction.reply({ content: '❌ Ticket system not configured!', ephemeral: true });
        }

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'panel') {
            const embed = new EmbedBuilder()
                .setTitle(interaction.options.getString('title'))
                .setDescription(interaction.options.getString('description'))
                .setColor(0x5865F2)
                .setFooter({ text: 'Click button below to create a ticket' });

            const row = new ActionRowBuilder()
                .addComponents(
                    new ButtonBuilder()
                        .setCustomId('create_ticket')
                        .setLabel('🎫 Create Ticket')
                        .setStyle(ButtonStyle.Primary)
                );

            return interaction.channel.send({ embeds: [embed], components: [row] });
        }

        const ticketData = await Ticket.findOne({ channelId: interaction.channel.id });
        
        if (subcommand === 'close') {
            if (!ticketData) return interaction.reply({ content: '❌ This is not a ticket channel!', ephemeral: true });
            
            ticketData.status = 'closed';
            ticketData.closedAt = new Date();
            await ticketData.save();

            const closedCat = await interaction.guild.channels.fetch(guildData.tickets.closedCategory);
            await interaction.channel.setParent(closedCat, { lockPermissions: false });
            await interaction.channel.permissionOverwrites.edit(ticketData.userId, { ViewChannel: false });
            
            return interaction.reply({ content: '🔒 Ticket closed and moved to Closed Tickets.' });
        }

        if (subcommand === 'delete') {
            if (!ticketData) return interaction.reply({ content: '❌ This is not a ticket channel!', ephemeral: true });
            
            await interaction.reply({ content: '🗑️ Deleting ticket in 5 seconds...' });
            setTimeout(() => interaction.channel.delete(), 5000);
        }

        if (subcommand === 'paid') {
            if (!ticketData) return interaction.reply({ content: '❌ This is not a ticket channel!', ephemeral: true });
            
            ticketData.status = 'paid';
            ticketData.paidAt = new Date();
            await ticketData.save();

            const paidCat = await interaction.guild.channels.fetch(guildData.tickets.paidCategory);
            await interaction.channel.setParent(paidCat, { lockPermissions: false });
            
            const paidEmbed = new EmbedBuilder()
                .setTitle('💰 Payment Received')
                .setDescription('This ticket has been marked as **PAID**.')
                .setColor(0x00FF00)
                .setTimestamp();
                
            return interaction.reply({ embeds: [paidEmbed] });
        }

        if (subcommand === 'add') {
            if (!ticketData) return interaction.reply({ content: '❌ This is not a ticket channel!', ephemeral: true });
            
            const user = interaction.options.getUser('user');
            await interaction.channel.permissionOverwrites.edit(user.id, {
                ViewChannel: true,
                SendMessages: true,
                ReadMessageHistory: true
            });
            return interaction.reply({ content: `✅ Added ${user} to the ticket.` });
        }
    }
};