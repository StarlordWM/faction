import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import marvelAPI from '../services/marvelRivalsAPI.js';

export default {
  data: new SlashCommandBuilder()
    .setName('compare')
    .setDescription('Compare stats between two players')
    .addStringOption(option =>
      option.setName('player1')
        .setDescription('First player username')
        .setRequired(true)
    )
    .addStringOption(option =>
      option.setName('player2')
        .setDescription('Second player username')
        .setRequired(true)
    ),

  async execute(interaction) {
    await interaction.deferReply();

    try {
      const player1Name = interaction.options.getString('player1');
      const player2Name = interaction.options.getString('player2');

      // Fetch both players' data
      const [player1Data, player2Data] = await Promise.all([
        marvelAPI.getPlayerStatsV2(player1Name),
        marvelAPI.getPlayerStatsV2(player2Name)
      ]);

      if (!player1Data || !player1Data.data) {
        await interaction.editReply(`❌ Player "${player1Name}" not found.`);
        return;
      }

      if (!player2Data || !player2Data.data) {
        await interaction.editReply(`❌ Player "${player2Name}" not found.`);
        return;
      }

      const p1 = player1Data.data;
      const p2 = player2Data.data;

      // Create comparison embed
      const embed = new EmbedBuilder()
        .setColor('#E42526')
        .setTitle('⚔️ Player Comparison')
        .setDescription(`Comparing **${p1.username || player1Name}** vs **${p2.username || player2Name}**`)
        .setTimestamp()
        .setFooter({ text: 'Marvel Rivals Stats Comparison' });

      // Compare ranks
      if (p1.competitive?.rank && p2.competitive?.rank) {
        const r1 = p1.competitive.rank;
        const r2 = p2.competitive.rank;
        
        embed.addFields({
          name: '🏆 Competitive Rank',
          value: [
            `**${p1.username || player1Name}**: ${r1.tier || 'Unranked'} ${r1.division || ''} (${r1.points || 0} RP)`,
            `**${p2.username || player2Name}**: ${r2.tier || 'Unranked'} ${r2.division || ''} (${r2.points || 0} RP)`
          ].join('\n'),
          inline: false
        });
      }

      // Compare general stats
      if (p1.stats && p2.stats) {
        const s1 = p1.stats;
        const s2 = p2.stats;

        // KDA Comparison
        embed.addFields({
          name: '⚔️ KDA',
          value: [
            `**${p1.username || player1Name}**: ${s1.kda || '0.00'}`,
            `**${p2.username || player2Name}**: ${s2.kda || '0.00'}`,
            `**Winner**: ${(s1.kda || 0) > (s2.kda || 0) ? '🏆 ' + (p1.username || player1Name) : '🏆 ' + (p2.username || player2Name)}`
          ].join('\n'),
          inline: true
        });

        // Win Rate Comparison
        embed.addFields({
          name: '📊 Win Rate',
          value: [
            `**${p1.username || player1Name}**: ${s1.win_rate || 0}%`,
            `**${p2.username || player2Name}**: ${s2.win_rate || 0}%`,
            `**Winner**: ${(s1.win_rate || 0) > (s2.win_rate || 0) ? '🏆 ' + (p1.username || player1Name) : '🏆 ' + (p2.username || player2Name)}`
          ].join('\n'),
          inline: true
        });

        // Matches Played
        embed.addFields({
          name: '🎮 Matches Played',
          value: [
            `**${p1.username || player1Name}**: ${s1.matches_played || 0}`,
            `**${p2.username || player2Name}**: ${s2.matches_played || 0}`,
            `**More Experience**: ${(s1.matches_played || 0) > (s2.matches_played || 0) ? (p1.username || player1Name) : (p2.username || player2Name)}`
          ].join('\n'),
          inline: true
        });

        // Kills Comparison
        embed.addFields({
          name: '💀 Total Kills',
          value: [
            `**${p1.username || player1Name}**: ${s1.kills?.toLocaleString() || 0}`,
            `**${p2.username || player2Name}**: ${s2.kills?.toLocaleString() || 0}`,
            `**Winner**: ${(s1.kills || 0) > (s2.kills || 0) ? '🏆 ' + (p1.username || player1Name) : '🏆 ' + (p2.username || player2Name)}`
          ].join('\n'),
          inline: true
        });

        // Damage Comparison
        if (s1.damage_dealt && s2.damage_dealt) {
          embed.addFields({
            name: '💥 Total Damage',
            value: [
              `**${p1.username || player1Name}**: ${s1.damage_dealt?.toLocaleString() || 0}`,
              `**${p2.username || player2Name}**: ${s2.damage_dealt?.toLocaleString() || 0}`,
              `**Winner**: ${(s1.damage_dealt || 0) > (s2.damage_dealt || 0) ? '🏆 ' + (p1.username || player1Name) : '🏆 ' + (p2.username || player2Name)}`
            ].join('\n'),
            inline: true
          });
        }

        // Wins vs Losses
        embed.addFields({
          name: '🎯 Win/Loss Record',
          value: [
            `**${p1.username || player1Name}**: ${s1.wins || 0}W - ${s1.losses || 0}L`,
            `**${p2.username || player2Name}**: ${s2.wins || 0}W - ${s2.losses || 0}L`
          ].join('\n'),
          inline: true
        });
      }

      // Compare most played heroes
      if (p1.heroes && p2.heroes && p1.heroes.length > 0 && p2.heroes.length > 0) {
        const topHero1 = p1.heroes[0];
        const topHero2 = p2.heroes[0];

        embed.addFields({
          name: '🦸 Most Played Hero',
          value: [
            `**${p1.username || player1Name}**: ${topHero1.name} (${topHero1.matches_played || 0} matches)`,
            `**${p2.username || player2Name}**: ${topHero2.name} (${topHero2.matches_played || 0} matches)`
          ].join('\n'),
          inline: false
        });
      }

      await interaction.editReply({ embeds: [embed] });

    } catch (error) {
      console.error('Error in compare command:', error);
      await interaction.editReply(`❌ Error comparing players: ${error.message}`);
    }
  },
};
