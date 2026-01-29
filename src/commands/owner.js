const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild');

const OWNER_ID = process.env.BOT_OWNER_ID;

module.exports = {
    data: new SlashCommandBuilder()
        .setName('owner')
        .setDescription('Owner management commands')
        .addSubcommand(sub =>
            sub.setName('authorize')
                .setDescription('Authorize a server')
                .addStringOption(opt => opt.setName('guildid').setDescription('Server ID').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('deauthorize')
                .setDescription('Remove server authorization')
                .addStringOption(opt => opt.setName('guildid').setDescription('Server ID').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('list')
                .setDescription('List authorized servers')
        ),

    async execute(interaction) {
        if (interaction.user.id !== OWNER_ID) {
            return interaction.reply({ content: '❌ Owner only!', ephemeral: true });
        }

        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'authorize') {
            const guildId = interaction.options.getString('guildid');
            await Guild.findOneAndUpdate(
                { guildId },
                { $set: { authorized: true } },
                { upsert: true, new: true }
            );
            return interaction.reply({ content: `✅ Authorized server ${guildId}`, ephemeral: true });
        }
        
        if (subcommand === 'deauthorize') {
            const guildId = interaction.options.getString('guildid');
            await Guild.findOneAndUpdate(
                { guildId },
                { $set: { authorized: false } }
            );
            return interaction.reply({ content: `❌ Deauthorized server ${guildId}`, ephemeral: true });
        }
        
        if (subcommand === 'list') {
            const guilds = await Guild.find({ authorized: true });
            const embed = new EmbedBuilder()
                .setTitle('Authorized Servers')
                .setDescription(guilds.map(g => `${g.guildName} (\`${g.guildId}\`)`).join('\n') || 'None')
                .setColor(0x00FF00);
            return interaction.reply({ embeds: [embed], ephemeral: true });
        }
    }
};