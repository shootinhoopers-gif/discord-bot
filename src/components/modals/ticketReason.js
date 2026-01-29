const { ChannelType, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Guild = require('../../models/Guild');
const Ticket = require('../../models/Ticket');

module.exports = {
    customId: 'ticket_reason_modal',
    
    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        const reason = interaction.fields.getTextInputValue('ticket_reason');
        
        guildData.tickets.ticketCounter += 1;
        await guildData.save();
        
        const ticketNum = guildData.tickets.ticketCounter;
        
        const channel = await interaction.guild.channels.create({
            name: `ticket-${ticketNum}`,
            type: ChannelType.GuildText,
            parent: guildData.tickets.openCategory,
            permissionOverwrites: [
                {
                    id: interaction.guild.id,
                    deny: [PermissionFlagsBits.ViewChannel]
                },
                {
                    id: interaction.user.id,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
                },
                ...guildData.tickets.supportRoles.map(roleId => ({
                    id: roleId,
                    allow: [PermissionFlagsBits.ViewChannel, PermissionFlagsBits.SendMessages, PermissionFlagsBits.ReadMessageHistory]
                }))
            ]
        });

        await Ticket.create({
            guildId: interaction.guild.id,
            channelId: channel.id,
            userId: interaction.user.id,
            ticketNumber: ticketNum,
            status: 'open'
        });

        const embed = new EmbedBuilder()
            .setTitle(`Ticket #${ticketNum}`)
            .setDescription(`**User:** ${interaction.user}\n**Reason:** ${reason}`)
            .setColor(0x5865F2)
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('close_ticket')
                    .setLabel('Close Ticket')
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId('mark_paid')
                    .setLabel('Mark as Paid')
                    .setStyle(ButtonStyle.Success)
            );

        await channel.send({ 
            content: `${interaction.user} <@&${guildData.tickets.supportRoles[0]}>`,
            embeds: [embed], 
            components: [row] 
        });

        await interaction.reply({ 
            content: `✅ Ticket created: ${channel}`, 
            ephemeral: true 
        });
    }
};