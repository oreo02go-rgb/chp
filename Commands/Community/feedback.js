const { SlashCommandBuilder, EmbedBuilder, PermissionFlagsBits } = require('discord.js');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('feedback')
        .setDescription('Submit feedback for a staff member')
        .addUserOption(o => o.setName('user').setDescription('The staff member to feedback').setRequired(true))
        .addIntegerOption(o => o.setName('rating')
            .setDescription('Rating from 1 to 5')
            .setRequired(true)
            .setMinValue(1)
            .setMaxValue(5))
        .addStringOption(o => o.setName('message').setDescription('Additional comments (optional)').setRequired(false)),

    async execute(interaction, client) {
        const { config } = client;
        const targetUser = interaction.options.getUser('user');
        const rating = interaction.options.getInteger('rating');
        const message = interaction.options.getString('message') || "No message provided.";
        const channel = await interaction.guild.channels.fetch(config.CHANNEL_FEEDBACK).catch(() => null);
        
        if (!channel) return interaction.reply({ content: "Feedback channel not found.", ephemeral: true });

        const imageEmbed = new EmbedBuilder()
            .setTitle('\u200B')
            .setImage('https://i.imgur.com/YBhJhrH.png');

        const detailsEmbed = new EmbedBuilder()
            .setAuthor({ name: `Feedback for ${targetUser.username}`, iconURL: targetUser.displayAvatarURL() })
            .addFields(
                { name: 'Rating', value: `${rating}/5 Stars`, inline: true },
                { name: 'Submitted By', value: `<@${interaction.user.id}>`, inline: true },
                { name: 'Message', value: `\`\`\`${message}\`\`\`` }
            )
            .setImage('https://i.imgur.com/xSPRy8V.png');

        await channel.send({ 
            content: `<@${targetUser.id}>`, 
            embeds: [imageEmbed, detailsEmbed] 
        });

        return interaction.reply({ content: "Thank you for your feedback!", ephemeral: true });
    }
};