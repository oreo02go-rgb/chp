const { SlashCommandBuilder, MessageFlags } = require("discord.js");
const config = require("../../config.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("say")
    .setDescription("Make the bot say something")
    .addStringOption(option =>
      option.setName('message')
        .setDescription('The message to say')
        .setRequired(true)),
  execute: async function (interaction, client) {
    const member = interaction.member;
    const isStaff = member.roles.cache.has("1477860561445322822");

    if (!isStaff) {
        return interaction.reply({ content: "You do not have permission to use this command.", flags: MessageFlags.Ephemeral });
    }
    const content = interaction.options.getString('message');
    await interaction.channel.send(content);
    await interaction.reply({ content: "Message sent.", flags: MessageFlags.Ephemeral });
  },
};