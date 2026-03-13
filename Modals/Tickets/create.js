const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, ChannelType, PermissionsBitField, MessageFlags } = require("discord.js");
const config = require("../../config.js");
const Docksys = require("../../Utils/Docksys/DocksysAPI");

module.exports = {
  customID: "ticketmodal",
  execute: async function (interaction, client, args) {
    const department = args[0];
    const reason = interaction.fields.getTextInputValue("reason");
    
    let categoryId, roleId, ticketType;
    switch (department) {
      case "general":
        categoryId = config.CATEGORY_GENERAL;
        roleId = config.ROLE_GENERAL;
        ticketType = "General Support";
        break;
      case "ia":
        categoryId = config.CATEGORY_IA;
        roleId = config.ROLE_IA;
        ticketType = "Internal Affairs";
        break;
      case "hr":
        categoryId = config.CATEGORY_HR;
        roleId = config.ROLE_HR;
        ticketType = "High Rank Support";
        break;
      default:
        return interaction.reply({ content: "Invalid ticket type.", flags: MessageFlags.Ephemeral });
    }

    const processingEmbed = new EmbedBuilder()
        .setTitle("Processing Ticket Creation")
        .setDescription("Please wait...");

    await interaction.reply({ embeds: [processingEmbed], flags: MessageFlags.Ephemeral });
    const robloxData = await Docksys.getRobloxData(interaction.user.id, interaction.guild.id);

    try {
        const guild = interaction.guild;
        const channel = await guild.channels.create({
            name: `${department}-${interaction.user.username}`,
            type: ChannelType.GuildText,
            parent: categoryId,
            topic: `Ticket for <@${interaction.user.id}> (${interaction.user.id}) | Type: ${ticketType}`,
            permissionOverwrites: [
              {
                id: guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel],
              },
              {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.AttachFiles],
              },
              {
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
              },
              {
                id: client.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.ManageChannels],
              },
            ],
        });

        const embed1 = new EmbedBuilder().setImage("https://media.discordapp.net/attachments/1477892598952628284/1477893043779539095/Untitled.jpg?ex=69ab07e7&is=69a9b667&hm=8f7020c1a6aabc7c8cb4f9f78e69b066a598a6617525c376bea99b9d48594667&=&format=webp&width=1215&height=405");

        const embed2 = new EmbedBuilder()
            .setTitle(ticketType)
            .setDescription(`Welcome to your **${ticketType}** ticket, <@${interaction.user.id}>.\n\n**Reason:**\n${reason}\n\nPlease use the buttons below to manage this ticket.`)
            .setImage("https://media.discordapp.net/attachments/1477892598952628284/1477893043779539095/Untitled.jpg?ex=69ab07e7&is=69a9b667&hm=8f7020c1a6aabc7c8cb4f9f78e69b066a598a6617525c376bea99b9d48594667&=&format=webp&width=1215&height=405");

        if (robloxData) {
    const profileUrl = `https://www.roblox.com/users/${robloxData.id}/profile`;
    const cleanUsername = robloxData.username.replace(/[_*`~]/g, '\\$&');

    embed2.addFields(
        { name: "Roblox Account", value: `[${cleanUsername}](${profileUrl})`, inline: true },
        { name: "Roblox Join Date", value: robloxData.joinDate ? `<t:${Math.floor(robloxData.joinDate.getTime() / 1000)}:D>` : "Unknown", inline: true }
    );
} else {
    embed2.addFields(
        { name: "Roblox Account", value: "Not Linked", inline: true },
        { name: "Roblox Join Date", value: "N/A", inline: true }
    );
}


        const claimBtn = new ButtonBuilder()
            .setCustomId("ticketclaim")
            .setLabel("Claim")
            .setStyle(ButtonStyle.Success);

        const closeBtn = new ButtonBuilder()
            .setCustomId("ticketclose")
            .setLabel("Close")
            .setStyle(ButtonStyle.Secondary);

        const row = new ActionRowBuilder().addComponents(claimBtn, closeBtn);

        await channel.send({ content: `<@${interaction.user.id}> <@&${roleId}>`, embeds: [embed1, embed2], components: [row] });

        const createdEmbed = new EmbedBuilder()
            .setTitle("Ticket Created")
            .setDescription("Your ticket has been created");

        const linkRow = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setLabel("Go to Ticket")
                .setStyle(ButtonStyle.Link)
                .setURL(channel.url)
        );

        await interaction.editReply({ embeds: [createdEmbed], components: [linkRow] });

    } catch (error) {
        console.error(error);
        await interaction.editReply({ content: "Failed to create ticket. Please contact an administrator.", embeds: [], components: [] });
    }
  }
};