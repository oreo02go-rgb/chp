const { SlashCommandBuilder, EmbedBuilder, MessageFlags, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const axios = require('axios');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('erlc')
        .setDescription('ER:LC Server Commands')
        .addSubcommand(sub => 
            sub.setName('commands')
                .setDescription('Run a command on the ER:LC server')
                .addStringOption(opt => 
                    opt.setName('command')
                        .setDescription('The command to run')
                        .setRequired(true)
                        .addChoices(
                            { name: ':h (Hint)', value: ':h' },
                            { name: ':m (Message)', value: ':m' },
                            { name: ':pm (Private Message)', value: ':pm' },
                            { name: ':kick (Kick)', value: ':kick' },
                            { name: ':ban (Ban)', value: ':ban' },
                            { name: ':heal (Heal)', value: ':heal' },
                            { name: ':kill (Kill)', value: ':kill' },
                            { name: ':respawn (Respawn)', value: ':respawn' },
                            { name: ':refresh (Refresh)', value: ':refresh' },
                            { name: ':wanted (Wanted)', value: ':wanted' },
                            { name: ':unwanted (Unwanted)', value: ':unwanted' },
                            { name: ':weather (Weather)', value: ':weather' },
                            { name: ':killlogs (Kill Logs)', value: ':killlogs' },
                            { name: ':admin (Admin Player)', value: ':admin' },
                            { name: ':unadmin (Unadmin Player)', value: ':unadmin' },
                            { name: ':mod (Mod Player)', value: ':mod' },
                            { name: ':unmod (Unmod Player)', value: ':unmod' },
                        )
                )
                .addStringOption(opt => opt.setName('target').setDescription('Target player username (Optional)'))
                .addStringOption(opt => opt.setName('argument').setDescription('Message or Reason (Optional)'))
        )
        .addSubcommand(sub => 
            sub.setName('info')
                .setDescription('Get In-Game Server Information')
        )
        .addSubcommand(sub => 
            sub.setName('players')
                .setDescription('Get a list of players currently on the server')
        ),

    async execute(interaction, client) {
        const config = client.config;
        const subcommand = interaction.options.getSubcommand();
        console.log(`[ERLC] User ${interaction.user.tag} (${interaction.user.id}) initiated /erlc ${subcommand}`);
        if (subcommand === 'commands') {
            if (!config.ROLE_ERLC_CMD || !interaction.member.roles.cache.has(config.ROLE_ERLC_CMD)) {
                return interaction.reply({ content: "You do not have permission to use this command!", flags: MessageFlags.Ephemeral });
            }

            await interaction.deferReply({ ephemeral: true });

            const command = interaction.options.getString('command');
            const target = interaction.options.getString('target');
            const argument = interaction.options.getString('argument');

            if (command === ':killlogs') {
                console.log(`[ERLC] Fetching kill logs...`);
                try {
                    const response = await axios.get(
                        `https://api.policeroleplay.community/v1/server/killlogs`,
                        { headers: { 'Server-Key': config.ERLC_API_KEY } }
                    );

                    const logs = response.data;
                    const latestLogs = logs.slice(0, 20);
                    
                    const description = latestLogs.map(log => 
                        `**Killer:** ${log.Killer}\n**Victim:** ${log.Victim}\n**Time:** <t:${Math.floor(new Date(log.Timestamp).getTime() / 1000)}:R>`
                    ).join('\n\n');

                    const embed = new EmbedBuilder()
                        .setTitle('Latest 20 Kill Logs')
                        .setDescription(description || 'No kill logs found.')

                    console.log(`[ERLC] Kill logs fetched successfully.`);
                    return await interaction.editReply({ embeds: [embed] });

                } catch (error) {
                    console.error('[ERLC Killlogs] Error:', error.message);
                    return await interaction.editReply({ content: "Failed to fetch kill logs." });
                }
            }
            let commandString = command;
            if (target) commandString += ` ${target}`;
            if (argument) commandString += ` ${argument}`;

            console.log(`[ERLC] Sending command: ${commandString}`);
            try {
                const response = await axios.post(
                    `https://api.policeroleplay.community/v1/server/command`,
                    { command: commandString },
                    { headers: { 'Server-Key': config.ERLC_API_KEY } }
                );

                const embed = new EmbedBuilder()
                    .setTitle('Command Sent')
                    .setDescription(`Successfully sent command: \`${commandString}\``)

                console.log(`[ERLC] Command sent successfully.`);
                await interaction.editReply({ embeds: [embed] });

            } catch (error) {
                console.error('[ERLC Command] Error:', error.message);
                const errorMsg = error.response?.data?.message || "Failed to send command to the server.";
                await interaction.editReply({ content: `Error: ${errorMsg}` });
            }
        }
        if (subcommand === 'info') {
            console.log(`[ERLC] Fetching server info...`);
            await interaction.deferReply();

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
                
                const joinBtn = new ButtonBuilder()
                    .setLabel('Quick Join')
                    .setStyle(ButtonStyle.Link)
                    .setURL(config.ERLC_JOIN_LINK);

                const refreshBtn = new ButtonBuilder()
                    .setCustomId('erlc_refresh')
                    .setLabel('Refresh')
                    .setStyle(ButtonStyle.Secondary)

                const row = new ActionRowBuilder().addComponents(joinBtn, refreshBtn);

                console.log(`[ERLC] Server info fetched successfully.`);
                await interaction.editReply({ embeds: [embed], components: [row] });

            } catch (error) {
                console.error('[ERLC Info] Error:', error.message);
                await interaction.editReply({ content: "Failed to fetch server information." });
            }
        }
        if (subcommand === 'players') {

            await interaction.deferReply();
            console.log(`[ERLC] Fetching player list...`);

            try {
                const response = await axios.get(`https://api.policeroleplay.community/v1/server/players`, {
                    headers: { 'Server-Key': config.ERLC_API_KEY }
                });

                const players = response.data;
                if (!Array.isArray(players) || players.length === 0) {
                    return await interaction.editReply({ content: "No players currently online." });
                }
                const pageSize = 10;
                const totalPages = Math.ceil(players.length / pageSize);
                const currentPage = 1;

                const generateEmbed = (page) => {
                    const start = (page - 1) * pageSize;
                    const end = start + pageSize;
                    const currentPlayers = players.slice(start, end);

                    const description = currentPlayers.map(p => {
                        let username = p.Player;
                        let userId = p.Id || p.ID || p.id || 'Unknown';

                        if (username.includes(':')) {
                            [username, userId] = username.split(':');
                        }

                        const profileUrl = userId !== 'Unknown'
    ? `https://www.roblox.com/users/${userId}/profile`
    : null;

let usernameDisplay = profileUrl
    ? `[${username}](${profileUrl})`
    : username;

let line = `\`-\` ${usernameDisplay} (\`${userId}\`) • ${p.Team}`;

                        if (p.Callsign) line += ` [\`${p.Callsign}\`]`;
                        return line;
                    }).join('\n');

                    return new EmbedBuilder()
                        .setTitle(`Server Players (${players.length})`)
                        .setDescription(description)
                        .setFooter({ text: `Page ${page} / ${totalPages}` })
                        .setTimestamp();
                };

                const row = new ActionRowBuilder().addComponents(
                    new ButtonBuilder()
                        .setCustomId(`erlc_players_prev_${currentPage}_${totalPages}`)
                        .setLabel('Prev')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(true),
                    new ButtonBuilder()
                        .setCustomId(`erlc_players_next_${currentPage}_${totalPages}`)
                        .setLabel('Next')
                        .setStyle(ButtonStyle.Secondary)
                        .setDisabled(totalPages <= 1)
                );

                await interaction.editReply({ embeds: [generateEmbed(currentPage)], components: [row] });
            } catch (error) {
                console.error('[ERLC Players] Error:', error.message);
                await interaction.editReply({ content: "Failed to fetch player list." });
            }
        }
    }
};