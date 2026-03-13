const { EmbedBuilder, MessageFlags } = require('discord.js');
const Request = require('../Database/Models/Staff/Request');

module.exports = {
    customID: "req", 
    execute: async (interaction, client) => {
        const data = await Request.findOne({ messageId: interaction.message.id });
        if (!data) return interaction.reply({ content: "This request has expired.", flags: MessageFlags.Ephemeral });

        if (interaction.customId === 'req_ack') {
            if (data.responders.includes(interaction.user.id)) {
                return interaction.reply({ content: "You already acknowledged this.", flags: MessageFlags.Ephemeral });
            }

            data.responders.push(interaction.user.id);
            await data.save();

            const embed = EmbedBuilder.from(interaction.message.embeds[0]);
            const fields = [...interaction.message.embeds[0].fields];
            fields[2] = { name: '**Responders**', value: `${data.responders.length}`, inline: true };
            embed.setFields(fields);

            await interaction.update({ embeds: [embed] });
            return interaction.channel.send({ content: `**${interaction.user.username}** acknowledged the request.` });
        }

        if (interaction.customId === 'req_list') {
            const list = data.responders.length > 0 ? data.responders.map(id => `• <@${id}>`).join('\n') : "No one yet.";
            const listEmbed = new EmbedBuilder().setTitle("Responders List").setDescription(list)
            return interaction.reply({ embeds: [listEmbed], flags: MessageFlags.Ephemeral });
        }
    }
};