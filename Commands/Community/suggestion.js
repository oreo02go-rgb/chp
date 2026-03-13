const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require("discord.js");
const Suggestion = require("../../Database/Models/Community/Suggestion");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("suggestion")
    .setDescription("Manage community suggestions")
    .addSubcommand((sub) =>
      sub
        .setName("submit")
        .setDescription("Submit a new suggestion")
        .addStringOption((opt) => opt.setName("content").setDescription("Your suggestion").setRequired(true))
    )
    .addSubcommand((sub) =>
      sub
        .setName("accept")
        .setDescription("Accept a suggestion")
        .addIntegerOption((opt) => opt.setName("id").setDescription("The suggestion ID").setRequired(true))
        .addStringOption((opt) => opt.setName("reason").setDescription("Reason for acceptance"))
    )
    .addSubcommand((sub) =>
      sub
        .setName("deny")
        .setDescription("Deny a suggestion")
        .addIntegerOption((opt) => opt.setName("id").setDescription("The suggestion ID").setRequired(true))
        .addStringOption((opt) => opt.setName("reason").setDescription("Reason for denial"))
    ),
  execute: async function (interaction, client) {
    const config = client.config;
    const subcommand = interaction.options.getSubcommand();

    if (subcommand === "submit") {
      const content = interaction.options.getString("content");
      const channel = await client.channels.fetch(config.CHANNEL_SUGGESTIONS).catch(() => null);

      if (!channel) {
        return interaction.reply({ content: "Suggestion channel not configured.", flags: MessageFlags.Ephemeral });
      }

      await interaction.deferReply({ flags: MessageFlags.Ephemeral });
      
      const count = await Suggestion.countDocuments({ guildId: interaction.guild.id });
      const suggestionId = count + 1;

      const embed = new EmbedBuilder()
        .setTitle("New Suggestion")
        .setThumbnail(interaction.user.displayAvatarURL())
        .addFields(
          { name: "Submitted by", value: `${interaction.user.tag} (\`${interaction.user.id}\`)` },
          { name: "Suggestion", value: content }
        )
        .setFooter({ text: `ID: #${suggestionId}` });

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId(`suggestion_upvote_${suggestionId}`)
          .setStyle(ButtonStyle.Secondary)
          .setEmoji("1467922638436569240")
          .setLabel("0"),
        new ButtonBuilder()
          .setCustomId(`suggestion_downvote_${suggestionId}`)
          .setStyle(ButtonStyle.Secondary)
          .setEmoji("1467922636901323039")
          .setLabel("0")
      );

      const msg = await channel.send({ embeds: [embed], components: [row] });
      await msg.startThread({
        name: `Suggestion #${suggestionId}`,
      });

      await Suggestion.create({
        guildId: interaction.guild.id,
        messageId: msg.id,
        channelId: channel.id,
        authorId: interaction.user.id,
        content: content,
        suggestionId: suggestionId,
      });

      await interaction.editReply({ content: "Suggestion submitted!" });
    } else {
      const isManager = interaction.member.roles.cache.has(config.ROLE_SUGGESTION_MANAGEMENT) || interaction.member.permissions.has("Administrator");
      if (!isManager) {
        return interaction.reply({ content: "You do not have permission to manage suggestions.", flags: MessageFlags.Ephemeral });
      }

      const id = interaction.options.getInteger("id");
      const reason = interaction.options.getString("reason") || "No reason provided";
      const suggestion = await Suggestion.findOne({ guildId: interaction.guild.id, suggestionId: id });

      if (!suggestion) {
        return interaction.reply({ content: "Suggestion not found.", flags: MessageFlags.Ephemeral });
      }

      const channel = await client.channels.fetch(suggestion.channelId).catch(() => null);
      if (!channel) return interaction.reply({ content: "Suggestion channel not found.", flags: MessageFlags.Ephemeral });

      const msg = await channel.messages.fetch(suggestion.messageId).catch(() => null);
      if (!msg) return interaction.reply({ content: "Suggestion message not found.", flags: MessageFlags.Ephemeral });

      const embed = EmbedBuilder.from(msg.embeds[0]);
      const status = subcommand === "accept" ? "Accepted" : "Denied";

      const fields = embed.data.fields || [];
      const statusFieldIdx = fields.findIndex(f => f.name === "Status");
      if (statusFieldIdx !== -1) {
        fields[statusFieldIdx].value = `${status} - ${reason}`;
      } else {
        fields.push({ name: "Status", value: `${status} - ${reason}`, inline: true });
      }
      embed.setFields(fields);

      // Disable buttons
      const components = msg.components[0].components.map(c => ButtonBuilder.from(c).setDisabled(true));
      const row = new ActionRowBuilder().addComponents(components);

      await msg.edit({ embeds: [embed], components: [row] });

      suggestion.status = status;
      await suggestion.save();

      await interaction.reply({ content: `Suggestion #${id} has been ${status.toLowerCase()}.`, flags: MessageFlags.Ephemeral });
    }
  },
};