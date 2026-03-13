const { EmbedBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, MessageFlags } = require("discord.js");
const config = require("../config.js");

module.exports = {
  customID: "ticketclaim",
  execute: async function (interaction, client) {
    const member = interaction.member;
    const isStaff = member.roles.cache.has(config.ROLE_GENERAL) || 
                    member.roles.cache.has(config.ROLE_IA) || 
                    member.roles.cache.has(config.ROLE_HR);

    if (!isStaff) {
      return interaction.reply({ content: "Only staff members can claim tickets.", flags: MessageFlags.Ephemeral });
    }

    const channel = interaction.channel;
    const topic = channel.topic || "";
    const claimMatch = topic.match(/Claimed: (\d+)/);
    const currentClaimerId = claimMatch ? claimMatch[1] : null;

    const message = interaction.message;
    const components = message.components[0].components;
    
    const claimButton = components.find(c => c.customId === "ticketclaim");
    const closeButton = components.find(c => c.customId === "ticketclose");

    if (claimButton.style !== ButtonStyle.Success) {
      if (currentClaimerId && currentClaimerId !== interaction.user.id) {
        return interaction.reply({ content: `This ticket is claimed by <@${currentClaimerId}>. Only they can unclaim it.`, flags: MessageFlags.Ephemeral });
      }
    }

    await interaction.deferReply();

    if (claimButton.style === ButtonStyle.Success) {
      const newTopic = `${topic} | Claimed: ${interaction.user.id}`;
      const newClaimBtn = ButtonBuilder.from(claimButton)
        .setLabel("Unclaim")
        .setStyle(ButtonStyle.Danger);
      const row = new ActionRowBuilder().addComponents(newClaimBtn, closeButton);

      await Promise.all([
        channel.setTopic(newTopic),
        message.edit({ components: [row] }),
      ]);
      await interaction.editReply({ content: `Ticket claimed by <@${interaction.user.id}>.` });
    }
    else {
      const newTopic = topic.replace(` | Claimed: ${currentClaimerId}`, "").replace(` | Claimed: ${interaction.user.id}`, ""); // Safety replace
      const newClaimBtn = ButtonBuilder.from(claimButton)
        .setLabel("Claim")
        .setStyle(ButtonStyle.Success);
      const row = new ActionRowBuilder().addComponents(newClaimBtn, closeButton);

      await Promise.all([
        channel.setTopic(newTopic),
        message.edit({ components: [row] }),
      ]);
      await interaction.editReply({ content: `Ticket unclaimed by <@${interaction.user.id}>.` });
    }
  },
};