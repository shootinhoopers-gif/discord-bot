module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const command = client.commands.get(interaction.commandName);
            if (!command) return;
            
            try {
                await command.execute(interaction);
            } catch (error) {
                console.error(error);
                await interaction.reply({ content: '❌ There was an error executing this command!', ephemeral: true });
            }
        }
        
        else if (interaction.isButton()) {
            let button = client.buttons.get(interaction.customId);
            
            if (!button) {
                for (const [key, value] of client.buttons) {
                    if (value.customId instanceof RegExp && value.customId.test(interaction.customId)) {
                        button = value;
                        break;
                    }
                }
            }
            
            if (button) {
                try {
                    await button.execute(interaction);
                } catch (error) {
                    console.error(error);
                    await interaction.reply({ content: '❌ Error processing button!', ephemeral: true });
                }
            }
        }
        
        else if (interaction.isStringSelectMenu()) {
            const select = client.selectMenus.get(interaction.customId);
            if (select) {
                try {
                    await select.execute(interaction);
                } catch (error) {
                    console.error(error);
                }
            }
        }
        
        else if (interaction.isModalSubmit()) {
            let modal = client.modals.get(interaction.customId);
            
            if (!modal) {
                for (const [key, value] of client.modals) {
                    if (value.customId instanceof RegExp && value.customId.test(interaction.customId)) {
                        modal = value;
                        break;
                    }
                }
            }
            
            if (modal) {
                try {
                    await modal.execute(interaction);
                } catch (error) {
                    console.error(error);
                    await interaction.reply({ content: '❌ Error processing form!', ephemeral: true });
                }
            }
        }
    }
};