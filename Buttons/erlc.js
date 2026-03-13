const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const axios = require('axios');

module.exports = {
    customID: 'erlc',
    execute: async function (interaction, client, args) {
        const action = args[0];
        
        if (action === 'players') {
            const direction = args[1]; 
            let currentPage = parseInt(args[2]);
            const totalPages = parseInt(args[3]);

            if (direction === 'prev') currentPage--;
            if (direction === 'next') currentPage++;

            const config = client.config;
            await interaction.deferUpdate();

            try {
                const response = await axios.get(`https://api.policeroleplay.community/v1/server/players`, {
                    headers: { 'Server-Key': config.ERLC_API_KEY }
                });

                const players = response.data;
                const pageSize = 10;
                
                const start = (currentPage - 1) * pageSize;
                const end = start + pageSize;
                const currentPlayers = players.slice(start, end);

                const description = currentPlayers.map(p => {
                    let username = p.Player;
                    let userId = p.Id || p.ID || p.id || 'Unknown';

                    if (username.includes(':')) {
                        [username, userId] = username.split(':');
                    }

                    let line = `\`-\` ${username} (\`${userId}\`) • ${p.Team}`;
                    if (p.Callsign) line += ` [\`${p.Callsign}\`]`;
                    return line;
                }).join('\n');

                const embed = new EmbedBuilder()
                    .setTitle(`Server Players (${players.length})`)
                    .setDescription(description)
                    .setFooter({ text: `Page ${currentPage} / ${totalPages}` })
                    .setTimestamp();

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId(`erlc_players_prev_${currentPage}_${totalPages}`)
                        .setLabel('Prev')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(currentPage <= 1),
                    new ButtonBuilder()
                        .setCustomId(`erlc_players_next_${currentPage}_${totalPages}`)
                        .setLabel('Next')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(currentPage >= totalPages)
                );

                await interaction.editReply({ embeds: [embed], components: [row] });
            } catch (error) {
                console.error('[ERLC Players Button] Error:', error.message);
            }
            return;
        }

        if (action !== 'refresh') return;

        const config = client.config;
        console.log(`[ERLC] Refreshing server info for ${interaction.user.tag}`);
        await interaction.deferUpdate();

        try {
            const headers = { 'Server-Key': config.ERLC_API_KEY };
            const response = await axios.get(`https://api.policeroleplay.community/v1/server`, {
                headers: headers
            });

            const data = response.data;
            let queueCount = 0;
            try {
                const queueRes = await axios.get(`https://api.policeroleplay.community/v1/server/queue`, { headers });
                if (Array.isArray(queueRes.data)) queueCount = queueRes.data.length;
            } catch (e) {}
            let policeCount = 0;
            let fireCount = 0;
            let sheriffCount = 0;
            try {
                const playersRes = await axios.get(`https://api.policeroleplay.community/v1/server/players`, { headers });
                if (Array.isArray(playersRes.data)) {
                    policeCount = playersRes.data.filter(p => p.Team === 'Police').length;
                    fireCount = playersRes.data.filter(p => p.Team === 'Fire').length;
                    sheriffCount = playersRes.data.filter(p => p.Team === 'Sheriff').length;
                }
            } catch (e) {}

            const policeLabel = 'Police';
            const fireLabel = 'Firefighter';
            const sheriffLabel = 'Sheriff';

            const embed = new EmbedBuilder()
                .setTitle('ER:LC Server Info')
                .setDescription(
                    `**General:**\n` +
                    `> **Server:** \`${data.Name || config.ERLC_SERVER_NAME}\`\n` +
                    `> **Join Code:** \`${data.JoinKey || config.ERLC_SERVER_CODE}\`\n\n` +
                    `**Departments:**\n` +
                    `> **${policeLabel}**: \`${policeCount} Active\`\n` +
                    `> **${fireLabel}**: \`${fireCount} Active\`\n` +
                    `> **${sheriffLabel}**: \`${sheriffCount} Active\`\n\n` +
                    `**Players:**\n` +
                    `> **Current Players:** \`${data.CurrentPlayers}/${data.MaxPlayers}\`\n` +
                    `> **Queue:** \`${queueCount} players\``
                );
            const components = interaction.message.components;

            await interaction.editReply({ embeds: [embed], components: components });

        } catch (error) {
            console.error('[ERLC Info Refresh] Error:', error.message);
        }
    }
};