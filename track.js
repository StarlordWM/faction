import { SlashCommandBuilder, EmbedBuilder } from 'discord.js';
import marvelAPI from '../services/marvelRivalsAPI.js';
import fs from 'fs';
import path from 'path';

// Simple file-based storage for tracked players
const TRACKING_FILE = './data/tracked_players.json';

// Ensure data directory exists
function ensureDataDir() {
  const dir = path.dirname(TRACKING_FILE);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
}

// Load tracked players
function loadTrackedPlayers() {
  ensureDataDir();
  if (!fs.existsSync(TRACKING_FILE)) {
    return {};
  }
  try {
    return JSON.parse(fs.readFileSync(TRACKING_FILE, 'utf8'));
  } catch {
    return {};
  }
}

// Save tracked players
function saveTrackedPlayers(data) {
  ensureDataDir();
  fs.writeFileSync(TRACKING_FILE, JSON.stringify(data, null, 2));
}

export default {
  data: new SlashCommandBuilder()
    .setName('track')
    .setDescription('Manage player tracking')
    .addSubcommand(subcommand =>
      subcommand
        .setName('add')
        .setDescription('Start tracking a player')
        .addStringOption(option =>
          option.setName('username')
            .setDescription('Player username to track')
            .setRequired(true)
        )
        .addChannelOption(option =>
          option.setName('channel')
            .setDescription('Channel for notifications (defaults to current channel)')
            .setRequired(false)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('remove')
        .setDescription('Stop tracking a player')
        .addStringOption(option =>
          option.setName('username')
            .setDescription('Player username to stop tracking')
            .setRequired(true)
        )
    )
    .addSubcommand(subcommand =>
      subcommand
        .setName('list')
        .setDescription('View all tracked players in this server')
    ),

  async execute(interaction) {
    const subcommand = interaction.options.getSubcommand();

    try {
      switch (subcommand) {
        case 'add': {
          await interaction.deferReply();
          
          const username = interaction.options.getString('username');
          const channel = interaction.options.getChannel('channel') || interaction.channel;

          // Verify player exists
          try {
            await marvelAPI.searchPlayer(username);
          } catch (error) {
            await interaction.editReply(`❌ Player "${username}" not found. Please verify the username.`);
            return;
          }

          // Load current tracking data
          const trackedPlayers = loadTrackedPlayers();
          const guildId = interaction.guildId;

          if (!trackedPlayers[guildId]) {
            trackedPlayers[guildId] = {};
          }

          // Add player to tracking
          trackedPlayers[guildId][username.toLowerCase()] = {
            username: username,
            channelId: channel.id,
            addedBy: interaction.user.id,
            addedAt: new Date().toISOString(),
            lastChecked: null,
            lastMatchId: null
          };

          saveTrackedPlayers(trackedPlayers);

          const embed = new EmbedBuilder()
            .setColor('#00FF00')
            .setTitle('✅ Player Tracking Added')
            .setDescription(`Now tracking **${username}**`)
            .addFields(
              { name: 'Notification Channel', value: `<#${channel.id}>`, inline: true },
              { name: 'Added By', value: `<@${interaction.user.id}>`, inline: true }
            )
            .setFooter({ text: 'You will receive notifications when this player plays matches' })
            .setTimestamp();

          await interaction.editReply({ embeds: [embed] });
          break;
        }

        case 'remove': {
          const username = interaction.options.getString('username');
          const trackedPlayers = loadTrackedPlayers();
          const guildId = interaction.guildId;

          if (!trackedPlayers[guildId] || !trackedPlayers[guildId][username.toLowerCase()]) {
            await interaction.reply({
              content: `❌ Player "${username}" is not being tracked in this server.`,
              ephemeral: true
            });
            return;
          }

          delete trackedPlayers[guildId][username.toLowerCase()];
          saveTrackedPlayers(trackedPlayers);

          const embed = new EmbedBuilder()
            .setColor('#FF0000')
            .setTitle('🗑️ Player Tracking Removed')
            .setDescription(`Stopped tracking **${username}**`)
            .setTimestamp();

          await interaction.reply({ embeds: [embed] });
          break;
        }

        case 'list': {
          const trackedPlayers = loadTrackedPlayers();
          const guildId = interaction.guildId;

          if (!trackedPlayers[guildId] || Object.keys(trackedPlayers[guildId]).length === 0) {
            await interaction.reply({
              content: '📭 No players are currently being tracked in this server.',
              ephemeral: true
            });
            return;
          }

          const playersList = Object.values(trackedPlayers[guildId])
            .map((player, index) => {
              const added = new Date(player.addedAt).toLocaleDateString();
              return `${index + 1}. **${player.username}** | <#${player.channelId}> | Added: ${added}`;
            })
            .join('\n');

          const embed = new EmbedBuilder()
            .setColor('#E42526')
            .setTitle('📋 Tracked Players')
            .setDescription(playersList)
            .setFooter({ text: `${Object.keys(trackedPlayers[guildId]).length} players tracked` })
            .setTimestamp();

          await interaction.reply({ embeds: [embed] });
          break;
        }
      }
    } catch (error) {
      console.error('Error in track command:', error);
      const errorMessage = `❌ Error managing player tracking: ${error.message}`;
      
      if (interaction.deferred) {
        await interaction.editReply(errorMessage);
      } else {
        await interaction.reply({ content: errorMessage, ephemeral: true });
      }
    }
  },
};
