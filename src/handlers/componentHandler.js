const fs = require('fs');
const path = require('path');

module.exports = (client) => {
    const buttonsPath = path.join(__dirname, '../components/buttons');
    if (fs.existsSync(buttonsPath)) {
        const buttonFiles = fs.readdirSync(buttonsPath).filter(file => file.endsWith('.js'));
        for (const file of buttonFiles) {
            const button = require(`../components/buttons/${file}`);
            client.buttons.set(button.customId, button);
        }
    }
    
    const selectsPath = path.join(__dirname, '../components/selectMenus');
    if (fs.existsSync(selectsPath)) {
        const selectFiles = fs.readdirSync(selectsPath).filter(file => file.endsWith('.js'));
        for (const file of selectFiles) {
            const select = require(`../components/selectMenus/${file}`);
            client.selectMenus.set(select.customId, select);
        }
    }
    
    const modalsPath = path.join(__dirname, '../components/modals');
    if (fs.existsSync(modalsPath)) {
        const modalFiles = fs.readdirSync(modalsPath).filter(file => file.endsWith('.js'));
        for (const file of modalFiles) {
            const modal = require(`../components/modals/${file}`);
            client.modals.set(modal.customId, modal);
        }
    }
    
    console.log(`✅ Loaded ${client.buttons.size} buttons, ${client.selectMenus.size} selects, ${client.modals.size} modals`);
};