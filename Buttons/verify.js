const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require("discord.js");
const Docksys = require("../Utils/Docksys/DocksysAPI");
const config = require("../config.js");

module.exports = {
  customID: "verify",
  execute: async function (interaction, client, args) {
    const action = args[0];

    await interaction.deferReply({ flags: MessageFlags.Ephemeral });
    const robloxData = await Docksys.getRobloxData(interaction.user.id, interaction.guild.id);
    const verificationUrl = `https://api.docksys.xyz/v1/api/verify/discord?pid=${config.DOCKSYS_PID}`;
    let profileUrl = null;
    let cleanUsername = null;
    if (robloxData) {
      profileUrl = `https://www.roblox.com/users/${robloxData.id}/profile`;
      cleanUsername = robloxData.username.replace(/[_*`~]/g, '\\$&');
    }
    if (action === "proceed") {
      if (!robloxData) {
        return interaction.editReply({
          content: "We couldn't verify your account. Please try linking again."
        });
      }

      const member = interaction.member;
      const role = await interaction.guild.roles.fetch(config.ROLE_VERIFIED).catch(() => null);

      const successEmbed = new EmbedBuilder()
        .setTitle("Verification Successful")
        .setDescription(`Successfully verified as **[${cleanUsername}](${profileUrl})**!`)
        .setThumbnail(`https://www.roblox.com/headshot-thumbnail/image?userId=${robloxData.id}&width=420&height=420&format=png`);
      if (role) {
        await member.roles.add(role).catch((e) => {
          console.error(`[Verification] Failed to add role: ${e.message}`);
          successEmbed.setFooter({ text: "Failed to add verified role - check bot permissions" });
        });
      }
      if (member.manageable && member.id !== interaction.guild.ownerId) {
        await member.setNickname(robloxData.username).catch((e) => {
          console.error(`[Verification] Failed to set nickname: ${e.message}`);
        });
      }

      return interaction.editReply({ embeds: [successEmbed], components: [] });
    }
    if (!robloxData) {
      const embed = new EmbedBuilder()
        .setTitle("Verification Required")
        .setDescription(
          "Your Discord account is not linked to a Roblox account.\n\n" +
          "Please click **Link Account** below to verify via Docksys."
        );

      const row = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setLabel("Link Account")
          .setStyle(ButtonStyle.Link)
          .setURL(verificationUrl)
          .setEmoji("1467922166216392838"),
        new ButtonBuilder()
          .setCustomId("verify_recheck")
          .setLabel("Recheck")
          .setStyle(ButtonStyle.Secondary)
      );

      return interaction.editReply({ embeds: [embed], components: [row] });
    }
    const embed = new EmbedBuilder()
      .setTitle("Account Linked")
      .setDescription(
        `You already have the Roblox account **[${cleanUsername}](${profileUrl})** linked.\n\n` +
        "To switch to a different Roblox account, click **Change Account** below.\n\n" +
        "To continue using your current account, click **Continue**."
      )
      .setThumbnail(`https://www.roblox.com/headshot-thumbnail/image?userId=${robloxData.id}&width=420&height=420&format=png`);

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setLabel("Change Account")
        .setStyle(ButtonStyle.Link)
        .setURL(verificationUrl)
        .setEmoji("1467922166216392838"),
      new ButtonBuilder()
        .setCustomId("verify_proceed")
        .setLabel("Continue")
        .setStyle(ButtonStyle.Success)
        .setEmoji("1467922638436569240")
    );

    return interaction.editReply({ embeds: [embed], components: [row] });
  },
};
