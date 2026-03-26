import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import marvelAPI from '../services/marvelRivalsAPI.js';

export default {
  data: new SlashCommandBuilder()
    .setName('matches')
    .setDescription('View recent match history for a player')
    .addStringOption(option =>
      option.setName('username')
        .setDescription('Player username')
        .setRequired(true)
    )
    .addIntegerOption(option =>
      option.setName('count')
        .setDescription('Number of matches to display (1-20)')
        .setMinValue(1)
        .setMaxValue(20)
        .setRequired(false)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const username = interaction.options.getString('username');
      const count = interaction.options.getInteger('count') || 10;

      // Get match history
      const matchData = await marvelAPI.getPlayerMatchHistoryV2(username, 1, count);

      if (!matchData || !matchData.data || matchData.data.length === 0) {
        await interaction.editReply(`❌ No match history found for "${username}".`);
        return;
      }

      const matches = matchData.data;

      // Create embed
      const embed = new EmbedBuilder()
        .setColor('#E42526')
        .setTitle(`🎮 Recent Matches - ${username}`)
        .setDescription(`Last ${matches.length} matches`)
        .setTimestamp()
        .setFooter({ text: 'Marvel Rivals Match History' });

      // Add match information
      matches.forEach((match, index) => {
        const result = match.result === 'win' ? '✅ Victory' : '❌ Defeat';
        const hero = match.hero_name || 'Unknown';
        const kda = `${match.kills || 0}/${match.deaths || 0}/${match.assists || 0}`;
        const damage = match.damage_dealt?.toLocaleString() || '0';
        const healing = match.healing_dealt?.toLocaleString() || '0';
        const map = match.map_name || 'Unknown Map';
        const mode = match.game_mode || 'Unknown Mode';
        const duration = match.duration ? `${Math.floor(match.duration / 60)}m ${match.duration % 60}s` : 'N/A';

        const matchInfo = [
          `**${result}** | ${mode}`,
          `🦸 Hero: **${hero}**`,
          `📍 Map: ${map}`,
          `⚔️ KDA: ${kda}`,
          `💥 Damage: ${damage}`,
          healing !== '0' ? `💚 Healing: ${healing}` : null,
          `⏱️ Duration: ${duration}`,
          match.timestamp ? `🕐 ${new Date(match.timestamp).toLocaleString()}` : null
        ].filter(Boolean).join('\n');

        embed.addFields({
          name: `Match ${index + 1}`,
          value: matchInfo,
          inline: false
        });
      });

      await interaction.editReply({ embeds: [embed] });

    } catch (error) {
      console.error('Error in matches command:', error);
      await interaction.editReply(`❌ Error fetching match history: ${error.message}`);
    }
  },
};
