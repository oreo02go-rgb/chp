const { Events } = require("discord.js");
const config = require("../../config.js");
const SessionSystem = require("../../Utils/Sessions/SessionSystem.js");

module.exports = {
  name: Events.ClientReady,
  once: true,
  execute: async function (client) {
    if (!config.CHANNEL_SESSION) return;

    const channel = await client.channels.fetch(config.CHANNEL_SESSION).catch(() => null);
    if (!channel) return console.error(`[Session] Could not find channel: ${config.CHANNEL_SESSION}`);

    const updateSessionMessage = async () => {
      try {
        const messages = await channel.messages.fetch({ limit: 20 });
        const mainMsg = messages.find(m => 
          m.author.id === client.user.id && 
          m.embeds.length > 0 && 
          m.embeds.some(e => e.title === "Server Status")
        );

        const payload = await SessionSystem.getSessionEmbed(client, config, "Offline");

        if (mainMsg) {
          await mainMsg.edit(payload);
        } else {
          await channel.send(payload);
        }
      } catch (error) {
        console.error("[Session] Auto-update error:", error);
      }
    };
    await updateSessionMessage();
    setInterval(updateSessionMessage, 60000);
  },
};