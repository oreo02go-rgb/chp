const { Events, EmbedBuilder, ActionRowBuilder, StringSelectMenuBuilder, StringSelectMenuOptionBuilder } = require("discord.js");
const config = require("../../config.js");

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute: async function (client) {
    if (!config.CHANNEL_ASSISTANCE) return;

    const channel = await client.channels.fetch(config.CHANNEL_ASSISTANCE).catch(() => null);
    if (!channel) {
      console.error(`[Tickets] Could not find assistance channel: ${config.CHANNEL_ASSISTANCE}`);
      return;
    }
    const messages = await channel.messages.fetch({ limit: 10 });
    const existingPanel = messages.find((m) => m.author.id === client.user.id && m.components.length > 0 && m.components[0].components[0].customId === "ticketcreate");

    if (existingPanel) {
      return;
    }

    const banner = new EmbedBuilder()
    .setImage('https://media.discordapp.net/attachments/1480454268073939034/1480454944535609424/Untitled.jpg?ex=69b5029c&is=69b3b11c&hm=8d643dd6ce89a20c6826b89c23fdbc30cd20db5aa58ceba5f0db5cd3a490bed1&=&format=webp&width=1215&height=405')

    const embed = new EmbedBuilder()
      .setTitle("Assistance Panel")
      .setDescription("Please select the department you wish to contact from the dropdown menu below.\n\n**Available Departments:**\n> **General Support**\n> **Internal Affairs**\n> **High Rank Support**")
      .setImage('https://media.discordapp.net/attachments/1480454268073939034/1480455622628737045/Untitled.jpg?ex=69b5033d&is=69b3b1bd&hm=032e3383df24d378b9b9b91ade3618a70943268e75738bcda08fb46f93e203fc&=&format=webp&width=1215&height=58')

    const selectMenu = new StringSelectMenuBuilder()
      .setCustomId("ticketcreate")
      .setPlaceholder("Select a department...")
      .addOptions(
        new StringSelectMenuOptionBuilder()
          .setLabel("General Support")
          .setDescription("Get help with general inquiries.")
          .setValue("general"),
        new StringSelectMenuOptionBuilder()
          .setLabel("Internal Affairs")
          .setDescription("Report misconduct or internal issues.")
          .setValue("ia"),
        new StringSelectMenuOptionBuilder()
          .setLabel("High Rank Support")
          .setDescription("Contact High Command.")
          .setValue("hr")
      );

    const row = new ActionRowBuilder().addComponents(selectMenu);

    await channel.send({ embeds: [banner, embed], components: [row] });
  },
};