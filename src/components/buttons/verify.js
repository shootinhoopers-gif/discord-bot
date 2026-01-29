const Guild = require('../../models/Guild');

module.exports = {
    customId: 'verify_user',
    
    async execute(interaction) {
        const guildData = await Guild.findOne({ guildId: interaction.guild.id });
        if (!guildData?.verification?.enabled) {
            return interaction.reply({ content: '❌ Verification not configured!', ephemeral: true });
        }

        const member = interaction.member;
        const roleId = guildData.verification.verifiedRole;
        
        if (member.roles.cache.has(roleId)) {
            return interaction.reply({ content: '✅ You are already verified!', ephemeral: true });
        }

        await member.roles.add(roleId);
        return interaction.reply({ 
            content: '✅ You have been verified! Welcome to the server.', 
            ephemeral: true 
        });
    }
};