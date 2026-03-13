const { EmbedBuilder, MessageFlags } = require("discord.js");
const discordTranscripts = require("discord-html-transcripts");
const config = require("../../config.js");

module.exports = {
  customID: "ticketclose",
  execute: async function (interaction, client) {
    const reason = interaction.fields.getTextInputValue("reason");
    const channel = interaction.channel;

    await interaction.reply({ content: "Closing Ticket & Saving Transcript...", flags: MessageFlags.Ephemeral });
    const attachment = await discordTranscripts.createTranscript(channel, {
      limit: -1,
      returnType: "attachment",
      filename: `transcript-${channel.name}.html`,
      saveImages: true,
      footerText: "Exported {number} message{s}",
      poweredBy: false,
    });
    const topic = channel.topic || "";
    const idMatch = topic.match(/Ticket for <@(\d+)>/);
    const userId = idMatch ? idMatch[1] : null;
    const typeMatch = topic.match(/\| Type: (.+)/);
    const ticketType = typeMatch ? typeMatch[1] : "Ticket Closed";

    const transcriptEmbed = new EmbedBuilder()
      .setTitle(ticketType)
      .setDescription(`**Ticket:** ${channel.name}\n**Closed By:** <@${interaction.user.id}>\n**Reason:** ${reason}`)
      .setImage('https://media.discordapp.net/attachments/1477892598952628284/1477893043779539095/Untitled.jpg?ex=69ab07e7&is=69a9b667&hm=8f7020c1a6aabc7c8cb4f9f78e69b066a598a6617525c376bea99b9d48594667&=&format=webp&width=1215&height=405')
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