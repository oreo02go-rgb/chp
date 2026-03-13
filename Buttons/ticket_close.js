const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require("discord.js");

module.exports = {
  customID: "ticketclose",
  execute: async function (interaction, client) {
    const modal = new ModalBuilder()
      .setCustomId("ticketclose")
      .setTitle("Close Ticket");

    const reasonInput = new TextInputBuilder()
      .setCustomId("reason")
      .setLabel("Reason for closing")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const row = new ActionRowBuilder().addComponents(reasonInput);
    modal.addComponents(row);

    await interaction.showModal(modal);
  },
};