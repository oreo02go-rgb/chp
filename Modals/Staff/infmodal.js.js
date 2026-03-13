const { EmbedBuilder, MessageFlags } = require('discord.js');
const Infraction = require('../../Database/Models/Staff/Infraction');

module.exports = {
    customID: "infmodal",
    execute: async (interaction, client) => {
        const caseId = interaction.fields.getTextInputValue('case_id_input').replace('#', '').trim();
        
        const record = await Infraction.findOne({ caseId: caseId });

        if (!record) {
            return interaction.editReply({ content: `Case #${caseId} not found.` }).catch(() => null);
        }

        await Infraction.deleteOne({ caseId: caseId });

        const targetUser = await client.users.fetch(record.targetId).catch(() => null);
        if (targetUser) {
            const dmEmbed = new EmbedBuilder()
                .setTitle("Staff Punishment Removed")
                .addFields(
                    { name: "Case", value: `#${record.caseId}`, inline: true },
                    { name: "Punishment", value: record.punishment, inline: true },
                    { name: "Status", value: "Removed/Expunged", inline: true }
                )
                .setFooter({ 
                    text: `Removed by ${interaction.user.tag}`, 
                    iconURL: interaction.user.displayAvatarURL() 
                });

            await targetUser.send({ embeds: [dmEmbed] }).catch(() => null);
        }
        return interaction.editReply({ 
            content: `Infraction #${caseId} removed and user notified.`,
            flags: MessageFlags.Ephemeral 
        }).catch(() => null);
    }
};