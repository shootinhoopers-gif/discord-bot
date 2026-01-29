module.exports = {
    name: 'ready',
    once: true,
    async execute(client) {
        console.log(`✅ Logged in as ${client.user.tag}`);
        
        client.user.setActivity('/help | Managing servers', { type: 'WATCHING' });
        
        setInterval(async () => {
            const Guild = require('../models/Guild');
            const guilds = await Guild.find({ 'counter.enabled': true });
            
            for (const guildData of guilds) {
                try {
                    const guild = await client.guilds.fetch(guildData.guildId);
                    const channel = await guild.channels.fetch(guildData.counter.channelId);
                    const memberCount = guild.memberCount;
                    const newName = guildData.counter.format.replace('{count}', memberCount);
                    
                    if (channel.name !== newName) {
                        await channel.setName(newName);
                    }
                } catch (err) {
                    console.error(`Error updating counter for ${guildData.guildId}:`, err.message);
                }
            }
        }, 5 * 60 * 1000);
    }
};