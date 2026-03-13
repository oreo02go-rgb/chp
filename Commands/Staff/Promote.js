const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const Promotion = require('../../Database/Models/Staff/Promotion');

const invisBanner = "https://images-ext-1.discordapp.net/external/pDqMC8Tw2Gpbmoz5mDetuk6nAe4CoaJXmyD_13YvZ0o/https/cdn.bmrg.app/invisible.png?format=webp&quality=lossless&width=1867&height=22";

module.exports = {
    data: new SlashCommandBuilder()
        .setName('promote')
        .setDescription('Promote a staff member')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageRoles)
        .addUserOption(o => o.setName('user').setDescription('The staff member').setRequired(true))
        .addRoleOption(o => o.setName('rank').setDescription('The new rank').setRequired(true))
        .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true)),

    async execute(interaction, client) {
        const { config } = client;
        const user = interaction.options.getUser('user');
        const rank = interaction.options.getRole('rank');
        const reason = interaction.options.getString('reason');

        if (!interaction.member.roles.cache.has(config.ROLE_PROMOTION_MANAGEMENT)) {
            return interaction.reply({ content: "Missing permissions.", flags: MessageFlags.Ephemeral });
        }

        const count = await Promotion.countDocuments();
        const caseId = (count + 1).toString();

        await Promotion.create({ 
            caseId, targetId: user.id, staffId: interaction.user.id, 
            reason, rankName: rank.name 
        });

        const embed = new EmbedBuilder()
            .setTitle("Staff Promotion")
            .setImage(invisBanner)
            .addFields(
                { name: "Case", value: `#${caseId}`, inline: true },
                { name: "User", value: `<@${user.id}>`, inline: true },
                { name: "New Rank", value: `${rank}`, inline: true },
                { name: "Reason", value: reason, inline: false }
            )
            .setFooter({ text: `Promoted by ${interaction.user.tag}`, iconURL: interaction.user.displayAvatarURL() });

        const row = new ActionRowBuilder().addComponents(
            new ButtonBuilder()
                .setCustomId(`void_trigger_${caseId}`)
                .setLabel('Void') 
                .setStyle(ButtonStyle.Danger)
        );

        await user.send({ embeds: [embed] }).catch(() => null);

        const logChan = await interaction.guild.channels.fetch(config.CHANNEL_PROMOTIONS).catch(() => null);
        if (logChan) await logChan.send({ embeds: [embed], components: [row] });

        return interaction.reply({ content: `Case #${caseId} logged.`, flags: MessageFlags.Ephemeral });
    }
};