const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const axios = require('axios');
const titleBannerLink = "(https://media.discordapp.net/attachments/1477892598952628284/1477914331466305546/Untitled1.jpg?ex=69aa72fa&is=69a9217a&hm=3c76290dfe4761d130613dfd57da8e916a56304a7a89b8fcf7c5df282b3b6151&=&format=webp&width=1215&height=405)";
const invisBannerLink = "https://media.discordapp.net/attachments/1477892598952628284/1477915640483549385/Untitled.jpg?ex=69aa7433&is=69a922b3&hm=da661f9d8f163d0b6bb347abcb6c2a9f2d5a90c4954f1407e49ee4db14fd8b8d&=&format=webp&width=1215&height=58";
const bannerLink = "https://media.discordapp.net/attachments/1477892598952628284/1477915640483549385/Untitled.jpg?ex=69aa7433&is=69a922b3&hm=da661f9d8f163d0b6bb347abcb6c2a9f2d5a90c4954f1407e49ee4db14fd8b8d&=&format=webp&width=1215&height=58";
const baseUrl = "https://api.policeroleplay.community/v1";

async function fetchServerData(client, config) {
  const headers = { "Server-Key": config.ERLC_API_KEY };
  let serverData = { CurrentPlayers: 0, MaxPlayers: 'N/A' };
  let queueCount = 0;
  let staffCount = 0;
  try {
    const serverResponse = await axios.get(`${baseUrl}/server`, { headers, timeout: 5000 });
    serverData = serverResponse.data;
  } catch (e) {
    console.error("Error fetching ERLC server data:", e.message);
  }
  try {
    const queueResponse = await axios.get(`${baseUrl}/server/queue`, { headers, timeout: 5000 });
    if (Array.isArray(queueResponse.data)) {
        queueCount = queueResponse.data.length;
    }
  } catch (e) {
  }
  try {
    const guild = await client.guilds.fetch(config.MAIN_GUILD_ID);
    const staffRole = await guild.roles.fetch(config.ROLE_ON_DUTY).catch(() => null);
    if (staffRole) {
        await guild.members.fetch(); 
        staffCount = guild.members.cache.filter((m) =>
            m.roles.cache.has(staffRole.id)
        ).size;
    } else {
        console.error(`[Staff Count] Could not find staff role with ID: ${config.ROLE_ON_DUTY}`);
    }
  } catch (e) {
    console.error("Error counting staff:", e.message);
  }

  return {
    playerCount: serverData.CurrentPlayers || 0,
    maxPlayers: serverData.MaxPlayers || 'N/A',
    queueCount: queueCount,
    staffCount,
  };
}

module.exports = {
    async getSessionEmbed(client, config, status = 'Offline', messageId = null, channel = null) {
        const data = await fetchServerData(client, config);

        const tembed = new EmbedBuilder()
            .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477914331466305546/Untitled1.jpg?ex=69aa72fa&is=69a9217a&hm=3c76290dfe4761d130613dfd57da8e916a56304a7a89b8fcf7c5df282b3b6151&=&format=webp&width=1215&height=405");

const infoEmbed = new EmbedBuilder()
            .setDescription(`You will be notified here when a staff member initiates a session. Do not attempt to join the server when it is shutdown.\n\nEnsure you have the <@&${config.ROLE_SESSION_PING}> role to be notified when a Server Startup takes place.`)
            .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477915640483549385/Untitled.jpg?ex=69aa7433&is=69a922b3&hm=da661f9d8f163d0b6bb347abcb6c2a9f2d5a90c4954f1407e49ee4db14fd8b8d&=&format=webp&width=1215&height=58")

        const statusEmbed = new EmbedBuilder()
            .setTitle("Server Status")
            .setDescription(`**Last Updated:** <t:${Math.floor(Date.now() / 1000)}:R>`)
            .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477915640483549385/Untitled.jpg?ex=69aa7433&is=69a922b3&hm=da661f9d8f163d0b6bb347abcb6c2a9f2d5a90c4954f1407e49ee4db14fd8b8d&=&format=webp&width=1215&height=58")
            .addFields(
              { name: "Player Count", value: `\`\`\` ${data.playerCount}/${data.maxPlayers} \`\`\``, inline: true },
              { name: "In Queue", value: `\`\`\` ${data.queueCount} \`\`\``, inline: true },
              { name: "Total Staff", value: `\`\`\` ${data.staffCount} \`\`\``, inline: true },
            );

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
              .setCustomId("status_indicator_btn")
              .setLabel(status === "Online" ? "Online" : "Offline")
              .setStyle(status === "Online" ? ButtonStyle.Success : ButtonStyle.Danger)
              .setDisabled(true),
            new ButtonBuilder()
              .setCustomId("sessionrole")
              .setStyle(ButtonStyle.Secondary)
              .setEmoji("1473586032518762539")
        );

        if (messageId && channel) {
            const existingMessage = await channel.messages.fetch(messageId);
            if (existingMessage) await existingMessage.edit({ embeds: [tembed, infoEmbed, statusEmbed], components: [row] });
            return;
        }
        return { embeds: [tembed, infoEmbed, statusEmbed], components: [row]};
    }
};