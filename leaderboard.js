import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import marvelAPI from '../services/marvelRivalsAPI.js';

export default {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View top players on the leaderboard')
    .addStringOption(option =>
      option.setName('platform')
        .setDescription('Platform (PC, PS5, Xbox)')
        .addChoices(
          { name: 'PC', value: 'pc' },
          { name: 'PlayStation 5', value: 'ps5' },
          { name: 'Xbox', value: 'xbox' }
        )
        .setRequired(false)
    )
    .addStringOption(option =>
      option.setName('rank')
        .setDescription('Minimum rank filter')
        .addChoices(
          { name: 'Grandmaster', value: 'grandmaster' },
          { name: 'Eternity', value: 'eternity' },
          { name: 'Diamond', value: 'diamond' },
          { name: 'Platinum', value: 'platinum' }
        )
        .setRequired(false)
    )
    .addIntegerOption(option =>
      option.setName('limit')
        .setDescription('Number of players to show (1-50)')
        .setMinValue(1)
        .setMaxValue(50)
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const platform = interaction.options.getString('platform') || 'pc';
      const rank = interaction.options.getString('rank');
      const limit = interaction.options.getInteger('limit') || 25;

      // Build filter options
      const options = { 
        platform,
        limit,
        offset: 0
      };
      
      if (rank) {
        options.rank = rank;
      }

      // Get leaderboard data
      const leaderboardData = await marvelAPI.getPlayerLeaderboard(options);

      if (!leaderboardData || !leaderboardData.data || leaderboardData.data.length === 0) {
        await interaction.editReply('❌ No leaderboard data available for these filters.');
        return;
      }

      const players = leaderboardData.data;

      // Create embed
      const embed = new EmbedBuilder()
        .setColor('#FFD700') // Gold color for leaderboard
        .setTitle(`🏆 Marvel Rivals Leaderboard`)
        .setDescription(`Top ${players.length} players on ${platform.toUpperCase()}${rank ? ` (${rank}+)` : ''}`)
        .setTimestamp()
        .setFooter({ text: 'Marvel Rivals Pro Players' });

      // Create leaderboard text
      const leaderboardText = players.map((player, index) => {
        const position = index + 1;
        const medal = position === 1 ? '🥇' : position === 2 ? '🥈' : position === 3 ? '🥉' : `${position}.`;
        const username = player.username || 'Unknown';
        const rankInfo = player.rank ? `${player.rank.tier} ${player.rank.division || ''}` : 'Unranked';
        const rp = player.rank?.points || 0;
        const winRate = player.win_rate || 0;

        return `${medal} **${username}**\n   ${rankInfo} | ${rp} RP | ${winRate}% WR`;
      }).join('\n\n');

      embed.setDescription(`Top ${players.length} players on ${platform.toUpperCase()}${rank ? ` (${rank}+)` : ''}\n\n${leaderboardText}`);

      // Add summary stats if available
      if (players.length > 0) {
        const avgRP = Math.round(players.reduce((sum, p) => sum + (p.rank?.points || 0), 0) / players.length);
        const avgWR = (players.reduce((sum, p) => sum + (p.win_rate || 0), 0) / players.length).toFixed(1);

        embed.addFields({
          name: '📊 Average Stats',
          value: `Average RP: **${avgRP}**\nAverage Win Rate: **${avgWR}%**`,
          inline: false
        });
      }

      await interaction.editReply({ embeds: [embed] });

    } catch (error) {
      console.error('Error in leaderboard command:', error);
      await interaction.editReply(`❌ Error fetching leaderboard: ${error.message}`);
    }
  },
};
