const { SlashCommandBuilder, MessageFlags, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require("discord.js");
const activeVotes = require("../../Utils/Sessions/SessionState");
const SessionSystem = require("../../Utils/Sessions/SessionSystem");

module.exports = {
  data: new SlashCommandBuilder()
    .setName("session")
    .setDescription("Manage game sessions")
    .addSubcommand((sub) =>
      sub
        .setName("vote")
        .setDescription("Start a voting session")
        .addIntegerOption((opt) =>
          opt
            .setName("votes")
            .setDescription("Number of votes needed")
            .setRequired(true)
        )
    )
    .addSubcommand((sub) =>
      sub
        .setName("start")
        .setDescription("Start the session (Ping voters, Online Status)")
    )
    .addSubcommand((sub) =>
      sub
        .setName("shutdown")
        .setDescription("Shutdown the session (Offline Status)")
    )
    .addSubcommand((sub) =>
      sub
        .setName("boost")
        .setDescription("Send a boost/low player count notification")
    )
    .addSubcommand((sub) =>
      sub.setName("full").setDescription("Send a server full notification.")
    ),
  async execute(interaction, client) {
    const config = client.config;
    if (!interaction.member.roles.cache.has(config.ROLE_ON_DUTY)) {
      return interaction.reply({
        content: "You do not have permission to use this command!",
        flags: MessageFlags.Ephemeral,
      });
    }
    
    const subcommand = interaction.options.getSubcommand();
    const sessionChannel = await client.channels.fetch(config.CHANNEL_SESSION).catch(() => null);
    if (!sessionChannel) return interaction.reply({ content: "Session channel not found.", flags: MessageFlags.Ephemeral });

    const upperEmbed = new EmbedBuilder().setImage("https://imgur.com/a/x4JouDe");
    if (subcommand === "vote") {
      const targetVotes = interaction.options.getInteger("votes");

      const embed = new EmbedBuilder()
        .setTitle("Session Vote")
        .setDescription(`We are organizing a session! Please click the button below to cast your vote.\n\n**Votes Needed:** 0/${targetVotes}`)
        .setImage("https://imgur.com/undefined");

      const voteBtn = new ButtonBuilder().setCustomId("sessionvote").setLabel(`0/${targetVotes}`).setStyle(ButtonStyle.Primary);
      const viewBtn = new ButtonBuilder().setCustomId("sessionview").setLabel("View Voters").setStyle(ButtonStyle.Secondary);
      const row = new ActionRowBuilder().addComponents(voteBtn, viewBtn);

      const msg = await sessionChannel.send({ embeds: [embed], components: [row] });
      await interaction.reply({ content: `Successfully ran **vote**.`, flags: MessageFlags.Ephemeral });

      activeVotes.set(sessionChannel.id, {
        voters: new Set(),
        target: targetVotes,
        messageId: msg.id,
      });
    }
    else if (subcommand === "start") {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      const voteData = activeVotes.get(sessionChannel.id);
      let pings = voteData && voteData.voters.size > 0 ? Array.from(voteData.voters).map((id) => `<@${id}>`).join(" ") : "@here";

      const startEmbed = new EmbedBuilder()
        .setTitle("Session Started!")
        .setDescription(`The session has officially started!\n\n**Server Info:**\nName: ${config.ERLC_SERVER_NAME}\nCode: \`${config.ERLC_SERVER_CODE}\`\n\nClick the button below to join immediately!`)
        .setImage("https://imgur.com/sf9I4QH");

      const joinBtn = new ButtonBuilder().setLabel("Quick Join").setStyle(ButtonStyle.Link).setURL(config.ERLC_JOIN_LINK);
      const roleBtn = new ButtonBuilder()
        .setCustomId("sessionrole")
        .setStyle(ButtonStyle.Secondary)
        .setEmoji("1473586032518762539");
      const row = new ActionRowBuilder().addComponents(joinBtn, roleBtn);

      await sessionChannel.send({ content: `<@&${config.ROLE_SESSION_PING}> ${pings}`, embeds: [upperEmbed, startEmbed], components: [row] });
      await interaction.editReply({ content: "Successfully ran **start**." });

      try {
        const messages = await sessionChannel.messages.fetch({ limit: 10 });
        const statusMsg = messages.find((m) => m.author.id === client.user.id && m.embeds.some((e) => e.title && e.title.includes("Status")));
        if (statusMsg) {
          const payload = await SessionSystem.getSessionEmbed(client, config, "Online");
          await statusMsg.edit(payload);
        }
      } catch (e) {
        console.error("Failed to update status embed:", e);
      }
      activeVotes.delete(sessionChannel.id);
    }
    else if (subcommand === "shutdown") {
      await interaction.deferReply({ flags: MessageFlags.Ephemeral });

      const shutdownEmbed = new EmbedBuilder()
        .setTitle("Session Shutdown")
        .setDescription("The session has concluded. Thank you to everyone who participated!\n\nStay tuned for the next session.")
        .setImage("https://imgur.com/FteDAZU");

      const roleBtn = new ButtonBuilder()
        .setCustomId("sessionrole")
        .setStyle(ButtonStyle.Secondary)
        .setEmoji("1473586032518762539");
      const row = new ActionRowBuilder().addComponents(roleBtn);

      await sessionChannel.send({ embeds: [upperEmbed, shutdownEmbed], components: [row] });
      await interaction.editReply({ content: "Successfully ran **shutdown**." });

      try {
        const messages = await sessionChannel.messages.fetch({ limit: 10 });
        const statusMsg = messages.find((m) => m.author.id === client.user.id && m.embeds.some((e) => e.title && e.title.includes("Status")));
        if (statusMsg) {
          const payload = await SessionSystem.getSessionEmbed(client, config, "Offline");
          await statusMsg.edit(payload);
        }
      } catch (e) {
        console.error(e);
      }
    }
    else if (subcommand === "boost") {
      const boostEmbed = new EmbedBuilder().setTitle("Low Player Count").setDescription("We need more players to keep the session going! \n\nIf you are available, please join us now!").setImage("https://imgur.com/3mfLepB");
      const joinBtn = new ButtonBuilder().setLabel("Quick Join").setStyle(ButtonStyle.Link).setURL(config.ERLC_JOIN_LINK);
      const row = new ActionRowBuilder().addComponents(joinBtn);
      await sessionChannel.send({ embeds: [upperEmbed, boostEmbed], components: [row] });
      await interaction.reply({ content: "Successfully ran **boost**.", flags: MessageFlags.Ephemeral });
    }
    else if (subcommand === "full") {
      const fullEmbed = new EmbedBuilder()
        .setTitle("Server Full!")
        .setDescription(`The server is currently full! Thank you everyone for the support.\n\nFull since: <t:${Math.floor(Date.now() / 1000)}:R>`)
        .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477915640483549385/Untitled.jpg?ex=69ad1733&is=69abc5b3&hm=42db897b452f7d2fa4419a2d851c8c0c5d56899428ab5e25d853e33021a8c989&=&format=webp&width=1215&height=58");
      await sessionChannel.send({ embeds: [upperEmbed, fullEmbed] });
      await interaction.reply({ content: "Successfully ran **full**.", flags: MessageFlags.Ephemeral });
    }
  },
};