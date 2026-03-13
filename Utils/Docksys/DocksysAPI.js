const axios = require("axios");
const config = require("../../config.js");

module.exports = {
  async getRobloxData(discordId, guildId) {
    if (!config.DOCKSYS_API_KEY) return null;

    try {
      const docksysRes = await axios.get("https://api.docksys.xyz/api/v1/public/discord-to-roblox", {
        headers: { Authorization: `Bearer ${config.DOCKSYS_API_KEY}` },
        params: { discordId, guildId, pid: config.DOCKSYS_PID },
        validateStatus: () => true,
      });

      if (docksysRes.status !== 200 || !docksysRes.data?.data?.robloxId) {
        return null;
      }

      const robloxId = docksysRes.data.data.robloxId;
      const robloxRes = await axios.get(`https://users.roblox.com/v1/users/${robloxId}`, {
        validateStatus: () => true,
      });

      if (robloxRes.status !== 200) {
        return {
          id: robloxId,
          username: "Unknown",
          joinDate: null,
          profileLink: `https://www.roblox.com/users/${robloxId}/profile`,
        };
      }

      const { name, created } = robloxRes.data;

      return {
        id: robloxId,
        username: name,
        joinDate: new Date(created),
        profileLink: `https://www.roblox.com/users/${robloxId}/profile`,
      };
    } catch (error) {
      console.error("[Docksys] API Error:", error.message);
      return null;
    }
  },
};