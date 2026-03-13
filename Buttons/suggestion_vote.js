const { EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder } = require("discord.js");
const Suggestion = require("../Database/Models/Community/Suggestion");

module.exports = {
  customID: "suggestion",
  execute: async function (interaction, client, args) {
    const type = args[0]; 
    const id = parseInt(args[1]);

    const suggestion = await Suggestion.findOne({ guildId: interaction.guild.id, suggestionId: id });
    if (!suggestion) {
      return interaction.reply({ content: "Suggestion not found in database.", flags: MessageFlags.Ephemeral });
    }

    const userId = interaction.user.id;
    let message = "";

    if (type === "upvote") {
      if (suggestion.downvoters.includes(userId)) {
        return interaction.reply({ content: "You have already downvoted this suggestion. Remove your downvote first.", flags: MessageFlags.Ephemeral });
      }
      if (suggestion.upvoters.includes(userId)) {
        suggestion.upvoters = suggestion.upvoters.filter((u) => u !== userId);
        message = "Removed upvote.";
      } else {
        suggestion.upvoters.push(userId);
        message = "Upvoted!";
      }
    } else if (type === "downvote") {
      if (suggestion.upvoters.includes(userId)) {
        return interaction.reply({ content: "You have already upvoted this suggestion. Remove your upvote first.", flags: MessageFlags.Ephemeral });
      }
      if (suggestion.downvoters.includes(userId)) {
        suggestion.downvoters = suggestion.downvoters.filter((u) => u !== userId);
        message = "Removed downvote.";
      } else {
        suggestion.downvoters.push(userId);
        message = "Downvoted!";
      }
    }

    await suggestion.save();
    const components = interaction.message.components[0].components;
    const newRow = new ActionRowBuilder();

    components.forEach((component) => {
      const btn = ButtonBuilder.from(component);
      if (btn.data.custom_id.includes("upvote")) {
        btn.setLabel(`${suggestion.upvoters.length}`);
      } else if (btn.data.custom_id.includes("downvote")) {
        btn.setLabel(`${suggestion.downvoters.length}`);
      }
      newRow.addComponents(btn);
    });

    await interaction.message.edit({ components: [newRow] });
    await interaction.reply({ content: message, flags: MessageFlags.Ephemeral });
  },
};