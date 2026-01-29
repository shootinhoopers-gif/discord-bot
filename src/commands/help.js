const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('help')
        .setDescription('View all available commands'),

    async execute(interaction) {
        const embed = new EmbedBuilder()
            .setTitle('🤖 Bot Commands')
            .setDescription('Here are all available commands:')
            .setColor(0x5865F2)
            .addFields(
                {
                    name: '🎫 Ticket System',
                    value: '`/setup tickets` - Configure categories\n`/ticket panel` - Send ticket creation panel\n`/ticket close` - Close current ticket\n`/ticket delete` - Delete ticket channel\n`/ticket paid` - Mark as paid\n`/ticket add` - Add user to ticket'
                },
                {
                    name: '⭐ Vouch System',
                    value: '`/setup vouch` - Configure vouch channel\n`/vouch @user Service` - Request vouch from customer'
                },
                {
                    name: '👮 Moderation',
                    value: '`/mod kick @user [reason]` - Kick user\n`/mod ban @user [reason] [days]` - Ban user\n`/mod timeout @user 1h [reason]` - Timeout user\n`/mod warn @user reason` - Warn user\n`/mod clear 10 [@user]` - Clear messages'
                },
                {
                    name: '🛠️ Setup',
                    value: '`/setup authorize` - Check authorization\n`/setup counter` - Member counter\n`/setup verification` - Verification system\n`/postrules` - Send rules message'
                },
                {
                    name: '👑 Owner Only',
                    value: '`/owner authorize guildid` - Authorize server\n`/owner deauthorize guildid` - Remove auth\n`/owner list` - List authorized servers'
                }
            )
            .setFooter({ text: 'Web Panel: http://localhost:3000' });
        
        await interaction.reply({ embeds: [embed], ephemeral: true });
    }
};