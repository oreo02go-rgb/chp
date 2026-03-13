const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits } = require('discord.js');
const Request = require('../../Database/Models/Staff/Request');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('request')
        .setDescription('Request assistance from other staff')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addStringOption(o => o.setName('reason').setDescription('Reason for the request').setRequired(true)),

    async execute(interaction, client) {
        const { config } = client;
        if (!interaction.member.roles.cache.has(config.ROLE_REQUEST_PERMISSION)) {
            return interaction.reply({ 
                content: "You do not have the required staff role to use this command.", 
                ephemeral: true 
            });
        }

        const reason = interaction.options.getString('reason');
        
        const channel = await interaction.guild.channels.fetch(config.CHANNEL_REQUESTS).catch(() => null);
        if (!channel) return interaction.reply({ content: "Request channel not found.", ephemeral: true });
        const onDutyRole = interaction.guild.roles.cache.get(config.ROLE_ON_DUTY);
        const onDutyCount = onDutyRole ? onDutyRole.members.size : 0;
        let playerCount = "Offline";
        try {
            const response = await fetch("https://api.policeroleplay.community/v1/server", {
                headers: { "Server-Key": config.ERLC_SERVER_KEY }
            });
            const data = await response.json();
            playerCount = data.Players !== undefined ? data.Players : "0";
        } catch (err) { playerCount = "Error"; }

        const embed = new EmbedBuilder()
            .setTitle('Staff Request')
            .setAuthor({ name: interaction.user.tag, iconURL: interaction.user.displayAvatarURL() })
            .setDescription(`**${interaction.user.displayName} (@${interaction.user.username})** is requesting staff in game; reason:\n\`\`\`${reason}\`\`\``)
            .addFields(
                { name: '**On Duty**', value: `${onDutyCount}`, inline: true },
                { name: '**Playercount**', value: `${playerCount}`, inline: true },
                { name: '**Responders**', value: '0', inline: true }
            )
            .setTimestamp()

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder().setCustomId('req_ack').setLabel('Acknowledge').setStyle(ButtonStyle.Success),
            new ButtonBuilder().setCustomId('req_list').setLabel('Responders').setStyle(ButtonStyle.Secondary)
        );

        const message = await channel.send({ content: "@here", embeds: [embed], components: [row] });
        await Request.create({
            requestId: message.id,
            staffId: interaction.user.id,
            reason: reason,
            channelId: channel.id,
            messageId: message.id,
            expiresAt: new Date(Date.now() + 3600000) 
        });

        return interaction.reply({ content: "Requested successfully.", ephemeral: true });
    }
};