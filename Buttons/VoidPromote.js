const { EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Promotion = require('../Database/Models/Staff/Promotion');

module.exports = {
    customID: "void", 
    execute: async (interaction, client) => {
        const config = client.config;
        const [action, type, caseId] = interaction.customId.split('_'); 
        if (!interaction.member.roles.cache.has(config.ROLE_PROMOTION_VOID)) {
            return interaction.reply({ content: "You do not have the required role to void promotions.", flags: MessageFlags.Ephemeral });
        }

        if (type === 'trigger') {
            const confirmRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`void_confirm_${caseId}`)
                    .setLabel('Void') 
                    .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                    .setCustomId(`void_cancel_${caseId}`)
                    .setLabel('Cancel')
                    .setStyle(ButtonStyle.Secondary)
            );

            return interaction.reply({ 
                content: `Confirm voiding Case #${caseId}?`, 
                components: [confirmRow], 
                flags: MessageFlags.Ephemeral 
            });
        }

        if (type === 'confirm') {
            const record = await Promotion.findOne({ caseId: caseId });
            if (!record) return interaction.reply({ content: "Record not found.", flags: MessageFlags.Ephemeral });

            await Promotion.deleteOne({ caseId: caseId });

            const targetUser = await client.users.fetch(record.targetId).catch(() => null);
            if (targetUser) {
                const voidEmbed = new EmbedBuilder()
                    .setTitle("Promotion Voided")
                    .setDescription(`Your promotion (Case #${caseId}) has been voided.`)
                await targetUser.send({ embeds: [voidEmbed] }).catch(() => null);
            }

            await interaction.update({ content: `Voided.`, components: [] });
            const disabledRow = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId(`voided_${caseId}`)
                    .setLabel(`Voided by ${interaction.user.username}`)
                    .setStyle(ButtonStyle.Secondary)
                    .setDisabled(true)
            );
            if (interaction.message.reference) {
                const logMsg = await interaction.channel.messages.fetch(interaction.message.reference.messageId);
                await logMsg.edit({ components: [disabledRow] });
            } else {
                await interaction.message.edit({ components: [disabledRow] });
            }
        }
        
        if (type === 'cancel') {
            await interaction.update({ content: "Cancelled.", components: [] });
        }
    }
};