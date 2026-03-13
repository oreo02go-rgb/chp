const config = require("../config.js");
const { MessageFlags } = require("discord.js");

module.exports = {
  customID: "sessionrole",
  execute: async function (interaction, client, args) {
    const roleId = config.ROLE_SESSION_PING;
    if (!roleId) {
      return interaction.reply({
        content: "The Session Ping role has not been configured.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const role = await interaction.guild.roles.fetch(roleId).catch(() => null);
    if (!role) {
      client.logs.warn(`[Session Role] The role ID '${roleId}' could not be found in the guild.`);
      return interaction.reply({
        content: "The configured Session Ping role could not be found on the server.",
        flags: MessageFlags.Ephemeral,
      });
    }

    const member = interaction.member;

    try {
      if (member.roles.cache.has(role.id)) {
        await member.roles.remove(role);
        await interaction.reply({ content: `The <@&${role.id}> role has been removed. You will no longer be pinged for sessions.`, flags: MessageFlags.Ephemeral });
      } else {
        await member.roles.add(role);
        await interaction.reply({ content: `You have been given the <@&${role.id}> role and will be pinged for sessions.`, flags: MessageFlags.Ephemeral });
      }
    } catch (error) {
      client.logs.error(`[Session Role] Failed to toggle role for ${interaction.user.tag}:`, error);
      await interaction.reply({ content: "I was unable to modify your roles. Please ensure I have the 'Manage Roles' permission and that my role is placed higher than the session role.", flags: MessageFlags.Ephemeral }).catch(() => {});
    }
  },
};