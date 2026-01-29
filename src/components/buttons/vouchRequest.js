const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    customId: /^vouch_submit_.*/,
    
    async execute(interaction) {
        const vouchId = interaction.customId.replace('vouch_submit_', '');
        
        const modal = new ModalBuilder()
            .setCustomId(`vouch_modal_${vouchId}`)
            .setTitle('Leave a Vouch');

        const ratingInput = new TextInputBuilder()
            .setCustomId('rating')
            .setLabel('Rating (1-5 stars)')
            .setStyle(TextInputStyle.Short)
            .setPlaceholder('5')
            .setRequired(true)
            .setMaxLength(1);

        const commentInput = new TextInputBuilder()
            .setCustomId('comment')
            .setLabel('Comment')
            .setStyle(TextInputStyle.Paragraph)
            .setPlaceholder('Great service, fast delivery...')
            .setRequired(true);

        modal.addComponents(
            new ActionRowBuilder().addComponents(ratingInput),
            new ActionRowBuilder().addComponents(commentInput)
        );

        await interaction.showModal(modal);
    }
};