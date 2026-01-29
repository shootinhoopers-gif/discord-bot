const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('utility')
        .setDescription('Utility commands')
        .addSubcommand(sub =>
            sub.setName('serverinfo')
                .setDescription('Show server information')
        )
        .addSubcommand(sub =>
            sub.setName('userinfo')
                .setDescription('Show user information')
                .addUserOption(opt => opt.setName('user').setDescription('Target user'))
        )
        .addSubcommand(sub =>
            sub.setName('avatar')
                .setDescription('Show user avatar')
                .addUserOption(opt => opt.setName('user').setDescription('Target user'))
        )
        .addSubcommand(sub =>
            sub.setName('ping')
                .setDescription('Check bot latency')
        )
        .addSubcommand(sub =>
            sub.setName('uptime')
                .setDescription('Show bot uptime')
        ),

    async execute(interaction) {
        const subcommand = interaction.options.getSubcommand();
        
        if (subcommand === 'serverinfo') {
            const guild = interaction.guild;
            const owner = await guild.fetchOwner();
            
            const embed = new EmbedBuilder()
                .setTitle(`${guild.name} Information`)
                .setThumbnail(guild.iconURL({ dynamic: true }))
                .setColor(0x5865F2)
                .addFields(
                    { name: '👑 Owner', value: owner.user.tag, inline: true },
                    { name: '👥 Members', value: guild.memberCount.toString(), inline: true },
                    { name: '📅 Created', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:R>`, inline: true },
                    { name: '📊 Channels', value: guild.channels.cache.size.toString(), inline: true },
                    { name: '🏷️ Roles', value: guild.roles.cache.size.toString(), inline: true },
                    { name: '🚀 Boosts', value: guild.premiumSubscriptionCount?.toString() || '0', inline: true }
                )
                .setFooter({ text: `ID: ${guild.id}` });
                
            await interaction.reply({ embeds: [embed] });
        }
        
        else if (subcommand === 'userinfo') {
            const target = interaction.options.getUser('user') || interaction.user;
            const member = await interaction.guild.members.fetch(target.id).catch(() => null);
            
            const embed = new EmbedBuilder()
                .setTitle(`${target.tag}`)
                .setThumbnail(target.displayAvatarURL({ dynamic: true }))
                .setColor(member?.roles?.hoist?.color || 0x5865F2)
                .addFields(
                    { name: '📅 Account Created', value: `<t:${Math.floor(target.createdTimestamp / 1000)}:R>`, inline: true },
                    { name: '📥 Joined Server', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:R>` : 'N/A', inline: true },
                    { name: '🏷️ Roles', value: member ? member.roles.cache.map(r => r).join(', ') || 'None' : 'N/A' },
                    { name: '👤 Nickname', value: member?.nickname || 'None', inline: true }
                )
                .setFooter({ text: `ID: ${target.id}` });
                
            await interaction.reply({ embeds: [embed] });
        }
        
        else if (subcommand === 'avatar') {
            const target = interaction.options.getUser('user') || interaction.user;
            const embed = new EmbedBuilder()
                .setTitle(`${target.tag}'s Avatar`)
                .setImage(target.displayAvatarURL({ size: 4096, dynamic: true }))
                .setColor(0x5865F2);
                
            await interaction.reply({ embeds: [embed] });
        }
        
        else if (subcommand === 'ping') {
            const sent = await interaction.deferReply({ fetchReply: true });
            const latency = sent.createdTimestamp - interaction.createdTimestamp;
            
            const embed = new EmbedBuilder()
                .setTitle('🏓 Pong!')
                .addFields(
                    { name: 'Bot Latency', value: `${latency}ms`, inline: true },
                    { name: 'API Latency', value: `${Math.round(interaction.client.ws.ping)}ms`, inline: true }
                )
                .setColor(latency < 100 ? 0x00FF00 : latency < 200 ? 0xFFA500 : 0xFF0000);
                
            await interaction.editReply({ embeds: [embed] });
        }
        
        else if (subcommand === 'uptime') {
            const uptime = process.uptime();
            const days = Math.floor(uptime / 86400);
            const hours = Math.floor((uptime % 86400) / 3600);
            const minutes = Math.floor((uptime % 3600) / 60);
            const seconds = Math.floor(uptime % 60);
            
            const embed = new EmbedBuilder()
                .setTitle('⏰ Bot Uptime')
                .setDescription(`${days}d ${hours}h ${minutes}m ${seconds}s`)
                .setColor(0x5865F2);
                
            await interaction.reply({ embeds: [embed] });
        }
    }
};