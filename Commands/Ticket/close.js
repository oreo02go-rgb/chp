const { SlashCommandBuilder, EmbedBuilder, MessageFlags } = require("discord.js");
const discordTranscripts = require("discord-html-transcripts");
const config = require("../../config.js");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("close")
    .setDescription("Close the current ticket.")
    .addStringOption(option =>
      option.setName('reason')
        .setDescription('The reason for closing the ticket.')
        .setRequired(false)),
  execute: async function (interaction, client) {
    const member = interaction.member;
    const isStaff = member.roles.cache.has(config.ROLE_GENERAL) || 
                    member.roles.cache.has(config.ROLE_IA) || 
                    member.roles.cache.has(config.ROLE_HR);

    if (!isStaff) {
        return interaction.reply({ content: "You do not have permission to use this command.", flags: MessageFlags.Ephemeral });
    }
    const channel = interaction.channel;
    const topic = channel.topic || "";

    if (!topic.includes("Ticket for")) {
      return interaction.reply({ content: "This command can only be used in ticket channels.", flags: MessageFlags.Ephemeral });
    }
    const reason = interaction.options.getString('reason') || "No reason provided";
    await interaction.reply({ content: "Closing Ticket & Saving Transcript...", flags: MessageFlags.Ephemeral });

    const attachment = await discordTranscripts.createTranscript(channel, {
      limit: -1,
      returnType: "attachment",
      filename: `transcript-${channel.name}.html`,
      saveImages: true,
      footerText: "Exported {number} message{s}",
      poweredBy: false,
    });

    const idMatch = topic.match(/Ticket for <@(\d+)>/);
    const userId = idMatch ? idMatch[1] : null;
    const typeMatch = topic.match(/\| Type: (.+)/);
    const ticketType = typeMatch ? typeMatch[1] : "Ticket Closed";

    const transcriptEmbed = new EmbedBuilder()
      .setTitle(ticketType)
      .setDescription(`**Ticket:** ${channel.name}\n**Closed By:** <@${interaction.user.id}>\n**Reason:** ${reason}`)
      .setImage('https://i.imgur.com/xSPRy8V.png')
      .setTimestamp();

    if (config.CHANNEL_TRANSCRIPTS) {
      const transcriptChannel = await client.channels.fetch(config.CHANNEL_TRANSCRIPTS).catch(() => null);
      if (transcriptChannel) {
        await transcriptChannel.send({ embeds: [transcriptEmbed], files: [attachment] });
      }
    }

    if (userId) {
      const user = await client.users.fetch(userId).catch(() => null);
      if (user) {
        await user.send({
          content: `Your ticket in **${interaction.guild.name}** has been closed.`,
          embeds: [transcriptEmbed],
          files: [attachment],
        }).catch(() => {});
      }
    }

    await channel.delete();
  },
};