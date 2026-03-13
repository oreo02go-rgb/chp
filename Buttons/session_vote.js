const { ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require("discord.js");
const activeVotes = require("../Utils/Sessions/SessionState");

module.exports = {
  customID: "sessionvote",
  execute: async function (interaction, client) {
    const voteData = activeVotes.get(interaction.channelId);

    if (!voteData || voteData.messageId !== interaction.message.id) {
      return interaction.reply({ content: "This voting session has ended or is invalid.", flags: MessageFlags.Ephemeral });
    }

    if (voteData.voters.has(interaction.user.id)) {
      voteData.voters.delete(interaction.user.id);
      await interaction.reply({ content: "You have withdrawn your vote.", flags: MessageFlags.Ephemeral });
    } else {
      voteData.voters.add(interaction.user.id);
      await interaction.reply({ content: "Vote registered!", flags: MessageFlags.Ephemeral });
    }
    const currentVotes = voteData.voters.size;
    const targetVotes = voteData.target;

    const voteBtn = new ButtonBuilder()
      .setCustomId("sessionvote")
      .setLabel(`${currentVotes}/${targetVotes}`)
      .setStyle(ButtonStyle.Primary)
      .setDisabled(currentVotes >= targetVotes);

    const viewBtn = new ButtonBuilder()
      .setCustomId("sessionview")
      .setLabel("View Voters")
      .setStyle(ButtonStyle.Secondary);

    const row = new ActionRowBuilder().addComponents(voteBtn, viewBtn);

    await interaction.message.edit({ components: [row] });
  },
};