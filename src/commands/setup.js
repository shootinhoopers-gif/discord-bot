const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');
const Guild = require('../models/Guild');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('setup')
        .setDescription('Configure bot settings')
        .setDefaultMemberPermissions(PermissionFlagsBits.Administrator)
        .addSubcommand(sub =>
            sub.setName('authorize')
                .setDescription('Authorize this server (Owner only)')
        )
        .addSubcommand(sub =>
            sub.setName('tickets')
                .setDescription('Setup ticket system')
                .addChannelOption(opt => opt.setName('open').setDescription('Open tickets category').setRequired(true))
                .addChannelOption(opt => opt.setName('closed').setDescription('Closed tickets category').setRequired(true))
                .addChannelOption(opt => opt.setName('paid').setDescription('Paid tickets category').setRequired(true))
                .addChannelOption(opt => opt.setName('transcripts').setDescription('Transcript channel').setRequired(true))
                .addRoleOption(opt => opt.setName('support').setDescription('Support role').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('vouch')
                .setDescription('Setup vouch system')
                .addChannelOption(opt => opt.setName('channel').setDescription('Vouch channel').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('counter')
                .setDescription('Setup member counter')
                .addStringOption(opt => opt.setName('format').setDescription('Counter format (use {count})').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('verification')
                .setDescription('Setup verification system')
                .addChannelOption(opt => opt.setName('channel').setDescription('Rules channel').setRequired(true))
                .addRoleOption(opt => opt.setName('role').setDescription('Verified role').setRequired(true))
        ),

    async execute(interaction) {
        let guildData = await Guild.findOne({ guildId: interaction.guild.id });
        
        if (!guildData || !guildData.authorized) {
            return interaction.reply({ 
                content: '❌ This server is not authorized. Contact the bot owner.',
                ephemeral: true 
            });
        }

        const subcommand = interaction.options.getSubcommand();

        switch(subcommand) {
            case 'authorize':
                return interaction.reply({ content: '✅ Server is authorized!', ephemeral: true });
                
            case 'tickets':
                guildData.tickets = {
                    enabled: true,
                    openCategory: interaction.options.getChannel('open').id,
                    closedCategory: interaction.options.getChannel('closed').id,
                    paidCategory: interaction.options.getChannel('paid').id,
                    transcriptChannel: interaction.options.getChannel('transcripts').id,
                    supportRoles: [interaction.options.getRole('support').id]
                };
                await guildData.save();
                return interaction.reply({ content: '✅ Ticket system configured!', ephemeral: true });
                
            case 'vouch':
                guildData.vouches = {
                    enabled: true,
                    vouchChannel: interaction.options.getChannel('channel').id
                };
                await guildData.save();
                return interaction.reply({ content: '✅ Vouch system configured!', ephemeral: true });
                
            case 'counter':
                const format = interaction.options.getString('format');
                const channel = await interaction.guild.channels.create({
                    name: format.replace('{count}', interaction.guild.memberCount),
                    type: 2,
                    permissionOverwrites: [
                        {
                            id: interaction.guild.id,
                            deny: ['Connect']
                        }
                    ]
                });
                guildData.counter = {
                    enabled: true,
                    channelId: channel.id,
                    format: format
                };
                await guildData.save();
                return interaction.reply({ content: '✅ Member counter created!', ephemeral: true });
                
            case 'verification':
                guildData.verification = {
                    enabled: true,
                    rulesChannel: interaction.options.getChannel('channel').id,
                    verifiedRole: interaction.options.getRole('role').id
                };
                await guildData.save();
                return interaction.reply({ content: '✅ Verification system configured! Use `/postrules` to post the rules message.', ephemeral: true });
        }
    }
};