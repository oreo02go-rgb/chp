const cron = require('node-cron');
const Infraction = require('../Database/Models/Staff/Infraction'); 
const { EmbedBuilder } = require('discord.js');

module.exports = (client) => {
    cron.schedule('* * * * *', async () => {
        const now = new Date();
        const expired = await Infraction.find({ expiresAt: { $lt: now } });

        if (expired.length > 0) {
            for (const record of expired) {
                await Infraction.deleteOne({ _id: record._id });
                const logChan = await client.channels.fetch(client.config.CHANNEL_INFRACTIONS).catch(() => null);
                if (logChan) {
                    const logEmbed = new EmbedBuilder()
                        .setTitle("Infraction Automatically Expired")
                        .setDescription(`Case #${record.caseId} for <@${record.targetId}> has reached its expiration date and was removed.`)
                        .addFields(
                            { name: "Original Punishment", value: record.punishment, inline: true },
                            { name: "Reason", value: record.reason, inline: true }
                        )
                        .setTimestamp();

                    await logChan.send({ embeds: [logEmbed] });
                }
                const user = await client.users.fetch(record.targetId).catch(() => null);
                if (user) {
                    await user.send(`Your staff infraction (Case #${record.caseId}) has expired and been removed from your record.`).catch(() => null);
                }
            }
            console.log(`[AUTO-EXPIRE] Removed ${expired.length} expired infractions.`);
        }
    });
};