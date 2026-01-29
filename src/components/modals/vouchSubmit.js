const { EmbedBuilder } = require('discord.js');
const Vouch = require('../../models/Vouch');
const Guild = require('../../models/Guild');

module.exports = {
    customId: /^vouch_modal_.*/,
    
    async execute(interaction) {
        const vouchId = interaction.customId.replace('vouch_modal_', '');
        const rating = parseInt(interaction.fields.getTextInputValue('rating'));
        const comment = interaction.fields.getTextInputValue('comment');
        
        if (rating < 1 || rating > 5 || isNaN(rating)) {
            return interaction.reply({ content: '❌ Rating must be 1-5!', ephemeral: true });
        }

        const vouch = await Vouch.findById(vouchId);
        if (!vouch) {
            return interaction.reply({ content: '❌ Vouch request expired!', ephemeral: true });
        }

        const guildData = await Guild.findOne({ guildId: vouch.guildId });
        
        vouch.rating = rating;
        vouch.comment = comment;
        vouch.status = 'completed';
        await vouch.save();

        const stars = '⭐'.repeat(rating);
        const embed = new EmbedBuilder()
            .setTitle(`${stars} New Vouch`)
            .addFields(
                { name: 'Customer', value: `<@${vouch.customerId}>`, inline: true },
                { name: 'Service', value: vouch.service, inline: true },
                { name: 'Rating', value: `${rating}/5`, inline: true },
                { name: 'Comment', value: comment }
            )
            .setColor(0xFFD700)
            .setTimestamp();

        const vouchChannel = await interaction.client.channels.fetch(guildData.vouches.vouchChannel);
        await vouchChannel.send({ embeds: [embed] });

        await interaction.reply({ content: '✅ Thank you for your vouch!', ephemeral: true });
    }
};