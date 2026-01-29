const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Guild = require('../models/Guild');
const Vouch = require('../models/Vouch');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('vouch')
        .setDescription('Request a vouch from a customer')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addUserOption(opt => opt.setName('customer').setDescription('Customer to request vouch from').setRequired(true))
        .addStringOption(opt => opt.setName('service').setDescription('Service provided').setRequired(true)),

    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData?.vouches?.enabled) {
            return interaction.reply({ content: '❌ Vouch system not configured!', ephemeral: true });
        }

        const customer = interaction.options.getUser('customer');
        const service = interaction.options.getString('service');

        const vouch = await Vouch.create({
            guildId: interaction.guild.id,
            customerId: customer.id,
            adminId: interaction.user.id,
            service: service,
            status: 'pending'
        });

        const embed = new EmbedBuilder()
            .setTitle('⭐ Vouch Request')
            .setDescription(`You have been requested to leave a vouch for **${service}** from **${interaction.guild.name}**.`)
            .setColor(0xFFD700);

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId(`vouch_submit_${vouch._id}`)
                    .setLabel('Leave Vouch')
                    .setStyle(ButtonStyle.Success)
            );

        try {
            await customer.send({ embeds: [embed], components: [row] });
            return interaction.reply({ content: `✅ Vouch request sent to ${customer.tag}`, ephemeral: true });
        } catch (err) {
            return interaction.reply({ content: `❌ Could not DM ${customer.tag}. They may have DMs disabled.`, ephemeral: true });
        }
    }
};