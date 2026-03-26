import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import marvelAPI from '../services/marvelRivalsAPI.js';

export default {
  data: new SlashCommandBuilder()
    .setName('player')
    .setDescription('Get player stats and information')
    .addStringOption(option =>
      option.setName('username')
        .setDescription('Player username')
        .setRequired(true)
    )
    .addBooleanOption(option =>
      option.setName('refresh')
        .setDescription('Force refresh player data')
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const username = interaction.options.getString('username');
      const refresh = interaction.options.getBoolean('refresh') || false;

      // Refresh player data if requested
      if (refresh) {
        await marvelAPI.updatePlayer(username);
        await interaction.editReply('🔄 Refreshing player data... This may take a moment.');
        await new Promise(resolve => setTimeout(resolve, 3000)); // Wait for data to update
      }

      // Get player stats
      const playerData = await marvelAPI.getPlayerStatsV2(username);

      if (!playerData || !playerData.data) {
        await interaction.editReply(`❌ Player "${username}" not found. Make sure the username is correct.`);
        return;
      }

      const player = playerData.data;

      // Create embed
      const embed = new EmbedBuilder()
        .setColor('#E42526') // Marvel red
        .setTitle(`📊 ${player.username || username}`)
        .setThumbnail(player.avatar ? marvelAPI.getImageURL(player.avatar) : null)
        .setTimestamp()
        .setFooter({ text: 'Marvel Rivals Stats' });

      // Add rank information
      if (player.competitive) {
        const rank = player.competitive.rank || {};
        embed.addFields({
          name: '🏆 Competitive Rank',
          value: `**${rank.tier || 'Unranked'}** ${rank.division || ''}\n${rank.points || 0} RP`,
          inline: true
        });
      }

      // Add general stats
      if (player.stats) {
        const stats = player.stats;
        embed.addFields(
          {
            name: '⚔️ Combat Stats',
            value: [
              `Kills: **${stats.kills || 0}**`,
              `Deaths: **${stats.deaths || 0}**`,
              `KDA: **${stats.kda || '0.00'}**`,
              `Damage: **${stats.damage_dealt?.toLocaleString() || 0}**`
            ].join('\n'),
            inline: true
          },
          {
            name: '🎮 Performance',
            value: [
              `Wins: **${stats.wins || 0}**`,
              `Losses: **${stats.losses || 0}**`,
              `Win Rate: **${stats.win_rate || '0'}%**`,
              `Matches: **${stats.matches_played || 0}**`
            ].join('\n'),
            inline: true
          }
        );
      }

      // Add most played heroes
      if (player.heroes && player.heroes.length > 0) {
        const topHeroes = player.heroes.slice(0, 5).map((hero, index) => 
          `${index + 1}. **${hero.name}** - ${hero.matches_played || 0} matches (${hero.win_rate || 0}% WR)`
        ).join('\n');

        embed.addFields({
          name: '🦸 Most Played Heroes',
          value: topHeroes || 'No data available',
          inline: false
        });
      }

      // Add recent activity
      if (player.last_updated) {
        embed.addFields({
          name: '🕐 Last Updated',
          value: new Date(player.last_updated).toLocaleString(),
          inline: false
        });
      }

      await interaction.editReply({ embeds: [embed] });

    } catch (error) {
      console.error('Error in player command:', error);
      await interaction.editReply(`❌ Error fetching player stats: ${error.message}`);
    }
  },
};
