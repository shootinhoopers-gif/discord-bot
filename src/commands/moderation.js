const { SlashCommandBuilder, PermissionFlagsBits, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('mod')
        .setDescription('Moderation commands')
        .setDefaultMemberPermissions(PermissionFlagsBits.ModerateMembers)
        .addSubcommand(sub =>
            sub.setName('kick')
                .setDescription('Kick a user')
                .addUserOption(opt => opt.setName('user').setDescription('User to kick').setRequired(true))
                .addStringOption(opt => opt.setName('reason').setDescription('Reason'))
        )
        .addSubcommand(sub =>
            sub.setName('ban')
                .setDescription('Ban a user')
                .addUserOption(opt => opt.setName('user').setDescription('User to ban').setRequired(true))
                .addStringOption(opt => opt.setName('reason').setDescription('Reason'))
                .addIntegerOption(opt => opt.setName('days').setDescription('Days of messages to delete (0-7)'))
        )
        .addSubcommand(sub =>
            sub.setName('timeout')
                .setDescription('Timeout a user')
                .addUserOption(opt => opt.setName('user').setDescription('User to timeout').setRequired(true))
                .addStringOption(opt => opt.setName('duration').setDescription('Duration (1m, 1h, 1d)').setRequired(true))
                .addStringOption(opt => opt.setName('reason').setDescription('Reason'))
        )
        .addSubcommand(sub =>
            sub.setName('warn')
                .setDescription('Warn a user')
                .addUserOption(opt => opt.setName('user').setDescription('User to warn').setRequired(true))
                .addStringOption(opt => opt.setName('reason').setDescription('Reason').setRequired(true))
        )
        .addSubcommand(sub =>
            sub.setName('clear')
                .setDescription('Clear messages')
                .addIntegerOption(opt => opt.setName('amount').setDescription('Number of messages (1-100)').setRequired(true))
                .addUserOption(opt => opt.setName('user').setDescription('Clear messages from specific user'))
        ),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        const target = interaction.options.getUser('user');
        const member = interaction.guild.members.cache.get(target?.id);
        const reason = interaction.options.getString('reason') || 'No reason provided';

        const logEmbed = (action, color) => new EmbedBuilder()
            .setTitle(`⚡ ${action}`)
            .addFields(
                { name: 'User', value: `${target.tag} (${target.id})`, inline: true },
                { name: 'Moderator', value: `${interaction.user.tag}`, inline: true },
                { name: 'Reason', value: reason }
            )
            .setColor(color)
            .setTimestamp();

        try {
            switch(subcommand) {
                case 'kick':
                    if (!member.kickable) return interaction.reply({ content: '❌ I cannot kick this user!', ephemeral: true });
                    await member.kick(reason);
                    await interaction.reply({ embeds: [logEmbed('User Kicked', 0xFFA500)] });
                    break;
                    
                case 'ban':
                    const days = interaction.options.getInteger('days') || 0;
                    if (!member.bannable) return interaction.reply({ content: '❌ I cannot ban this user!', ephemeral: true });
                    await member.ban({ deleteMessageDays: days, reason });
                    await interaction.reply({ embeds: [logEmbed('User Banned', 0xFF0000)] });
                    break;
                    
                case 'timeout':
                    const duration = interaction.options.getString('duration');
                    const time = parseDuration(duration);
                    if (!time) return interaction.reply({ content: '❌ Invalid duration format! Use 1m, 1h, 1d', ephemeral: true });
                    await member.timeout(time, reason);
                    await interaction.reply({ embeds: [logEmbed('User Timed Out', 0xFFFF00)] });
                    break;
                    
                case 'warn':
                    await interaction.reply({ embeds: [logEmbed('User Warned', 0xFFA500)] });
                    try {
                        await target.send(`⚠️ You were warned in **${interaction.guild.name}**: ${reason}`);
                    } catch {}
                    break;
                    
                case 'clear':
                    const amount = interaction.options.getInteger('amount');
                    if (amount < 1 || amount > 100) return interaction.reply({ content: '❌ Amount must be between 1-100!', ephemeral: true });
                    
                    const messages = await interaction.channel.messages.fetch({ limit: amount });
                    const filtered = interaction.options.getUser('user') 
                        ? messages.filter(m => m.author.id === interaction.options.getUser('user').id)
                        : messages;
                        
                    await interaction.channel.bulkDelete(filtered, true);
                    await interaction.reply({ content: `🗑️ Deleted ${filtered.size} messages.`, ephemeral: true });
                    break;
            }
        } catch (error) {
            console.error(error);
            return interaction.reply({ content: `❌ Error: ${error.message}`, ephemeral: true });
        }
    }
};

function parseDuration(str) {
    const match = str.match(/^(\d+)([mhd])$/);
    if (!match) return null;
    const num = parseInt(match[1]);
    const type = match[2];
    if (type === 'm') return num * 60 * 1000;
    if (type === 'h') return num * 60 * 60 * 1000;
    if (type === 'd') return num * 24 * 60 * 60 * 1000;
    return null;
}