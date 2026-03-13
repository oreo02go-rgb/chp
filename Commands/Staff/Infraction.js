const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits, ActionRowBuilder, ButtonBuilder, ButtonStyle, MessageFlags } = require('discord.js');
const Infraction = require('../../Database/Models/Staff/Infraction');
const ms = require('ms');

const invisBanner = "https://images-ext-1.discordapp.net/external/pDqMC8Tw2Gpbmoz5mDetuk6nAe4CoaJXmyD_13YvZ0o/https/cdn.bmrg.app/invisible.png?format=webp&quality=lossless&width=1867&height=22";

module.exports = {
    data: new SlashCommandBuilder()
        .setName('infraction')
        .setDescription('Staff infraction system')
        .setDefaultMemberPermissions(PermissionFlagsBits.ManageMessages)
        .addSubcommand(sub =>
            sub.setName('add')
                .setDescription('Issue an infraction')
                .addUserOption(o => o.setName('user').setDescription('The staff member').setRequired(true))
                .addStringOption(o => o.setName('punishment').setDescription('Type').setRequired(true).addChoices(
                    { name: 'Notice', value: 'Notice' }, { name: 'Inactivity Notice', value: 'Inactivity Notice' },
                    { name: 'Warning', value: 'Warning' }, { name: 'Strike', value: 'Strike' },
                    { name: 'Demotion', value: 'Demotion' }, { name: 'Suspension', value: 'Suspension' },
                    { name: 'Under Investigation', value: 'Under Investigation' }, { name: 'Termination', value: 'Termination' }
                ))
                .addStringOption(o => o.setName('reason').setDescription('Reason').setRequired(true))
                .addStringOption(o => o.setName('notes').setDescription('Optional notes'))
                .addStringOption(o => o.setName('expires').setDescription('Duration (1d, 1w, 1m, 1y)'))
        )
        .addSubcommand(sub =>
            sub.setName('view')
                .setDescription('View infractions for a user')
                .addUserOption(o => o.setName('target').setDescription('The staff member to view').setRequired(true))
        ),

    async execute(interaction, client) {
        const config = client.config;
        const subcommand = interaction.options.getSubcommand();

        if (!interaction.member.roles.cache.has(config.ROLE_INFRACTION_MANAGEMENT)) {
            return interaction.reply({ content: "Missing permissions.", flags: MessageFlags.Ephemeral });
        }

        if (subcommand === 'view') {
            const target = interaction.options.getUser('target');
            const records = await Infraction.find({ targetId: target.id }).sort({ createdAt: 1 });

            if (!records.length) return interaction.reply({ content: "No infractions found.", flags: MessageFlags.Ephemeral });

            const embed = new EmbedBuilder()
                .setTitle(`Staff Records: ${target.tag}`)
                .setImage(invisBanner);

            const detailedInfo = records.map((r) => {
                let text = `**Case #${r.caseId}**\n` +
                           `Punishment: ${r.punishment}\n` +
                           `Reason: ${r.reason}\n` +
                           `Date: <t:${Math.floor(r.createdAt.getTime()/1000)}:f>`;
                if (r.notes) text += `\nNotes: ${r.notes}`;
                if (r.expiresAt) {
                    const ts = Math.floor(r.expiresAt.getTime()/1000);
                    text += `\nExpiration: <t:${ts}:R> (<t:${ts}:d>)`;
                }
                return text;
            }).join('\n\n---\n\n');

            embed.setDescription(detailedInfo);

            const row = new ActionRowBuilder().addComponents(
                new ButtonBuilder().setCustomId('inf').setLabel('Delete Infraction').setStyle(ButtonStyle.Danger)
            );

            return interaction.reply({ embeds: [embed], components: [row], flags: MessageFlags.Ephemeral });
        }

        if (subcommand === 'add') {
            const user = interaction.options.getUser('user');
            const punishment = interaction.options.getString('punishment');
            const reason = interaction.options.getString('reason');
            const notes = interaction.options.getString('notes');
            const expiresStr = interaction.options.getString('expires');
            const count = await Infraction.countDocuments();
            const caseId = (count + 1).toString();
            let expiresAt = null;
            if (expiresStr) {
                let durationInput = expiresStr.toLowerCase();
                if (durationInput === '1m') durationInput = '30d'; 
                if (durationInput.endsWith('y')) durationInput = durationInput.replace('y', '365d');

                const duration = ms(durationInput);
                if (duration) expiresAt = new Date(Date.now() + duration);
            }

            await Infraction.create({ caseId, targetId: user.id, staffId: interaction.user.id, reason, punishment, notes, expiresAt });

            const embed = new EmbedBuilder()
                .setTitle("Staff Punishment")
                .setImage(invisBanner)
                .addFields(
                    { name: "Case", value: `#${caseId}`, inline: true },
                    { name: "Punishment", value: punishment, inline: true },
                    { name: "Date", value: `<t:${Math.floor(Date.now() / 1000)}:F>`, inline: true },
                    { name: "Reason", value: reason, inline: true }
                )
                .setFooter({ 
                    text: `Issued by ${interaction.user.tag}`, 
                    iconURL: interaction.user.displayAvatarURL() 
                });

            if (notes) embed.addFields({ name: "Notes", value: notes, inline: true });

            if (expiresAt) {
                const ts = Math.floor(expiresAt.getTime() / 1000);
                embed.addFields({ name: "Expiration", value: `<t:${ts}:R> (<t:${ts}:d>)`, inline: false });
            }
            await user.send({ embeds: [embed] }).catch(() => null);
            const logChan = await interaction.guild.channels.fetch(config.CHANNEL_INFRACTIONS).catch(() => null);
            if (logChan) await logChan.send({ embeds: [embed] });

            return interaction.reply({ content: `Infraction logged as #${caseId}.`, flags: MessageFlags.Ephemeral });
        }
    }
};