const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Guild = require('../models/Guild');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('postrules')
        .setDescription('Post rules message with verification button')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addStringOption(opt => opt.setName('title').setDescription('Rules title').setRequired(true))
        .addStringOption(opt => opt.setName('rules').setDescription('Rules text (use \\n for new lines)').setRequired(true))
        .addStringOption(opt => opt.setName('button').setDescription('Button text').setRequired(true)),

    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData?.verification?.enabled) {
            return interaction.reply({ content: '❌ Verification system not configured! Use `/setup verification` first.', ephemeral: true });
        }

        const embed = new EmbedBuilder()
            .setTitle(interaction.options.getString('title'))
            .setDescription(interaction.options.getString('rules'))
            .setColor(0x5865F2)
            .setTimestamp();

        const row = new ActionRowBuilder()
            .addComponents(
                new ButtonBuilder()
                    .setCustomId('verify_user')
                    .setLabel(interaction.options.getString('button'))
                    .setStyle(ButtonStyle.Success)
            );

        const msg = await interaction.channel.send({ embeds: [embed], components: [row] });
        
        guildData.verification.rulesMessageId = msg.id;
        await guildData.save();
        
        return interaction.reply({ content: '✅ Rules posted!', ephemeral: true });
    }
};