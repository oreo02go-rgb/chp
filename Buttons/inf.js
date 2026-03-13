const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

module.exports = {
    customID: "inf", 
    execute: async (interaction, client) => {
        const modal = new ModalBuilder()
            .setCustomId('infmodal') 
            .setTitle('Delete Infraction');

        const input = new TextInputBuilder()
            .setCustomId('case_id_input')
            .setLabel("Enter Case ID")
            .setStyle(TextInputStyle.Short)
            .setRequired(true);

        modal.addComponents(new ActionRowBuilder().addComponents(input));
        await interaction.showModal(modal);
    }
};