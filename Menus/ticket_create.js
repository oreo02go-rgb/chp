const { ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder, MessageFlags } = require("discord.js");
const config = require("../config.js");

module.exports = {
  customID: "ticketcreate",
  execute: async function (interaction, client) {
    const value = interaction.values[0];
    let categoryId, roleId, ticketType;

    switch (value) {
      case "general":
        categoryId = config.CATEGORY_GENERAL;
        roleId = config.ROLE_GENERAL;
        ticketType = "General Support";
        break;
      case "ia":
        categoryId = config.CATEGORY_IA;
        roleId = config.ROLE_IA;
        ticketType = "Internal Affairs";
        break;
      case "hr":
        categoryId = config.CATEGORY_HR;
        roleId = config.ROLE_HR;
        ticketType = "High Rank Support";
        break;
      default:
        return interaction.reply({ content: "Invalid selection.", flags: MessageFlags.Ephemeral });
    }

    if (!categoryId || !roleId) {
      return interaction.reply({ content: "This ticket category is not configured properly.", flags: MessageFlags.Ephemeral });
    }
    const guild = interaction.guild;
    const existingChannel = guild.channels.cache.find(
      (c) => c.parentId === categoryId && c.topic && c.topic.includes(interaction.user.id)
    );

    if (existingChannel) {
      return interaction.reply({
        content: `You already have an open ${ticketType} ticket: <#${existingChannel.id}>`,
        flags: MessageFlags.Ephemeral,
      });
    }
    const modal = new ModalBuilder()
      .setCustomId(`ticketmodal_${value}`)
      .setTitle("Ticket Creation");

    const reasonInput = new TextInputBuilder()
      .setCustomId("reason")
      .setLabel("Reason for ticket")
      .setStyle(TextInputStyle.Paragraph)
      .setRequired(true);

    const row = new ActionRowBuilder().addComponents(reasonInput);
    modal.addComponents(row);

    await interaction.showModal(modal);
  },
};