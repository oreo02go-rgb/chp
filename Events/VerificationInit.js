const { Events, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const config = require("../config.js");

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute: async function (client) {
    if (!config.CHANNEL_VERIFICATION) return;

    const channel = await client.channels.fetch(config.CHANNEL_VERIFICATION).catch(() => null);
    if (!channel) {
      console.error(`[Verification] Could not find verification channel: ${config.CHANNEL_VERIFICATION}`);
      return;
    }

    const messages = await channel.messages.fetch({ limit: 10 });
    const existingPanel = messages.find((m) => m.author.id === client.user.id && m.components.length > 0 && m.components[0].components[0].customId === "verify_start");

    if (existingPanel) {
      return;
    }

    console.log("[Verification] Sending verification panel...");

    const embed1 = new EmbedBuilder()
      .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477893075039682570/Untitled.jpg?ex=69ab07ef&is=69a9b66f&hm=45b79f0f0f97e7e12403539b3f86c319687bd4f90f23f84dd6970c9178f4870c&=&format=webp&width=1215&height=405");

    const embed2 = new EmbedBuilder()
      .setTitle("Server Verification")
      .setDescription("Welcome to the server! Please verify your account to gain access to the rest of the channels.\n\nClick the **Verify** button below to get started.")
      .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477915640483549385/Untitled.jpg?ex=69aa7433&is=69a922b3&hm=da661f9d8f163d0b6bb347abcb6c2a9f2d5a90c4954f1407e49ee4db14fd8b8d&=&format=webp&width=1215&height=58");

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId("verify_start")
        .setLabel("Verify")
        .setStyle(ButtonStyle.Success)
    );

    await channel.send({ embeds: [embed1, embed2], components: [row] });
  },
};