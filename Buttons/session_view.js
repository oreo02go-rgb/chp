const activeVotes = require("../Utils/Sessions/SessionState");
const { MessageFlags } = require("discord.js");

module.exports = {
  customID: "sessionview",
  execute: async function (interaction, client) {
    const voteData = activeVotes.get(interaction.channelId);

    if (!voteData || voteData.messageId !== interaction.message.id) {
      return interaction.reply({ content: "This voting session has ended or is invalid.", flags: MessageFlags.Ephemeral });
    }

    if (voteData.voters.size === 0) {
      return interaction.reply({ content: "No one has voted yet.", flags: MessageFlags.Ephemeral });
    }

    const voters = Array.from(voteData.voters).map((id) => `<@${id}>`).join("\n");

    await interaction.reply({ content: `**Current Voters:**\n${voters}`, flags: MessageFlags.Ephemeral });
  },
};