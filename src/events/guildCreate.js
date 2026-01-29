const Guild = require('../models/Guild');

module.exports = {
    name: 'guildCreate',
    async execute(guild) {
        console.log(`Joined new guild: ${guild.name} (${guild.id})`);
        
        await Guild.findOneAndUpdate(
            { guildId: guild.id },
            { 
                guildName: guild.name,
                ownerId: guild.ownerId,
                authorized: false
            },
            { upsert: true, new: true }
        );
        
        try {
            const owner = await guild.fetchOwner();
            await owner.send({
                content: `👋 Thanks for adding me to **${guild.name}**!\n\n⚠️ **This bot requires manual authorization by the bot owner.**\nPlease contact the bot owner with your Server ID: \`${guild.id}\` to get access to all features.`
            });
        } catch (err) {
            console.log('Could not DM guild owner');
        }
    }
};