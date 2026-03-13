const { SlashCommandBuilder, ButtonBuilder, ButtonStyle, ActionRowBuilder, MessageFlags } = require("discord.js");
const config = require("../../config.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("claim")
    .setDescription("Claim the current ticket."),
  execute: async function (interaction, client) {
    const member = interaction.member;
    const isStaff = member.roles.cache.has(config.ROLE_GENERAL) || 
                    member.roles.cache.has(config.ROLE_IA) || 
                    member.roles.cache.has(config.ROLE_HR);
    if (!isStaff) {
        return interaction.reply({ content: "You do not have permission to use this command.", flags: MessageFlags.Ephemeral });
    }

    await interaction.deferReply();

    const channel = interaction.channel;
    const topic = channel.topic || "";

    if (!topic.includes("Ticket for")) {
      return interaction.editReply({ content: "This command can only be used in ticket channels." });
    }

    if (topic.includes("| Claimed:")) {
      return interaction.editReply({ content: "This ticket is already claimed." });
    }

    const newTopic = `${topic} | Claimed: ${interaction.user.id}`;
    const [_, messages] = await Promise.all([
      channel.setTopic(newTopic),
      channel.messages.fetch({ limit: 100 })
    ]);
    const ticketMsg = messages.find(m => m.author.id === client.user.id && m.components.length > 0 && m.components[0].components.some(c => c.customId === "ticketclaim"));

    if (ticketMsg) {
      const components = ticketMsg.components[0].components;
      const originalClaimBtn = components.find(c => c.customId === "ticketclaim");
      const originalCloseBtn = components.find(c => c.customId === "ticketclose");

      if (originalClaimBtn && originalCloseBtn) {
        const newClaimBtn = ButtonBuilder.from(originalClaimBtn).setLabel("Unclaim").setStyle(ButtonStyle.Danger);
        const row = new ActionRowBuilder().addComponents(newClaimBtn, originalCloseBtn);
        await ticketMsg.edit({ components: [row] });
      }
    }

    await interaction.editReply(`Ticket claimed by <@${interaction.user.id}>.`);
  },
};