# Marvel Rivals Discord Bot

A comprehensive Discord bot for tracking Marvel Rivals stats, live games, pro players, character pick rates, and meta analysis.

## 🎮 Features

### Player Tracking
- **Live Game Tracking**: Monitor players and receive notifications when they finish matches
- **Player Stats**: View detailed statistics for any player including rank, KDA, win rate
- **Match History**: View recent matches with detailed performance data
- **Auto-refresh**: Option to force refresh player data from the API

### Pro Player & Leaderboard
- **Leaderboard**: View top players by platform (PC, PS5, Xbox)
- **Rank Filtering**: Filter leaderboards by rank tiers
- **Pro Player Tracking**: Track professional players and get notified of their matches

### Hero & Meta Analysis
- **Hero Stats**: Detailed statistics for any hero including pick rate, win rate, ban rate
- **Meta Overview**: Current meta snapshot with top picked, highest win rate, and most banned heroes
- **Role Filtering**: Filter meta data by role (Vanguard, Duelist, Strategist)
- **Pick Rates**: See how popular each hero is in competitive play

### Automated Notifications
- **Match Notifications**: Real-time notifications when tracked players finish matches
- **Customizable Channels**: Set different notification channels for different players
- **Scheduled Updates**: Automatic periodic checking for new matches

## 📦 Installation

### Prerequisites
- Node.js 18.x or higher
- A Discord account and server
- Marvel Rivals API key from [marvelrivalsapi.com](https://marvelrivalsapi.com)

### Step 1: Clone or Download

```bash
# If you have git
git clone <repository-url>
cd marvel-rivals-bot

# Or download and extract the zip file
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Discord Bot Setup

1. Go to [Discord Developer Portal](https://discord.com/developers/applications)
2. Click "New Application" and give it a name
3. Go to the "Bot" section:
   - Click "Add Bot"
   - Under "Privileged Gateway Intents", enable:
     - Server Members Intent
     - Message Content Intent
   - Click "Reset Token" and copy your bot token
4. Go to "OAuth2" > "URL Generator":
   - Select scopes: `bot`, `applications.commands`
   - Select bot permissions: 
     - Send Messages
     - Embed Links
     - Read Message History
   - Copy the generated URL and use it to invite the bot to your server

### Step 4: Get Marvel Rivals API Key

1. Visit [marvelrivalsapi.com](https://marvelrivalsapi.com)
2. Create an account or log in
3. Go to Dashboard > Settings
4. Generate an API key
5. Copy your API key

### Step 5: Configuration

1. Copy `.env.example` to `.env`:
```bash
cp .env.example .env
```

2. Edit `.env` and fill in your credentials:
```env
# Discord Bot Configuration
DISCORD_TOKEN=your_discord_bot_token_here
CLIENT_ID=your_discord_application_client_id_here
GUILD_ID=your_discord_server_id_here  # Optional, for faster testing

# Marvel Rivals API Configuration
MARVEL_RIVALS_API_KEY=your_marvelrivalsapi_key_here

# Optional: Set update intervals (in minutes)
PLAYER_UPDATE_INTERVAL=5
```

To find your CLIENT_ID:
- Go to Discord Developer Portal
- Select your application
- Copy the "Application ID" from the General Information page

To find your GUILD_ID (optional, for testing):
- Enable Developer Mode in Discord (Settings > Advanced > Developer Mode)
- Right-click your server and click "Copy ID"

### Step 6: Deploy Commands

```bash
npm run deploy
```

This will register all slash commands with Discord. If you provided a GUILD_ID, commands will be available instantly in that server. Without it, commands will be deployed globally (takes up to 1 hour).

### Step 7: Start the Bot

```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

## 🎯 Commands

### `/player <username> [refresh]`
Get detailed stats for a player
- `username`: Player's Marvel Rivals username
- `refresh`: (Optional) Force refresh player data from API

**Example:** `/player Sypeh refresh:true`

### `/matches <username> [count]`
View recent match history for a player
- `username`: Player's Marvel Rivals username
- `count`: (Optional) Number of matches to show (1-20, default: 10)

**Example:** `/matches Sypeh count:15`

### `/leaderboard [platform] [rank] [limit]`
View top players on the leaderboard
- `platform`: (Optional) PC, PS5, or Xbox (default: PC)
- `rank`: (Optional) Filter by minimum rank
- `limit`: (Optional) Number of players to show (1-50, default: 25)

**Example:** `/leaderboard platform:PC rank:grandmaster limit:50`

### `/hero <name> [rank]`
Get hero statistics and meta information
- `name`: Hero name (e.g., "Iron Man", "Spider-Man")
- `rank`: (Optional) Filter stats by rank tier

**Example:** `/hero name:Iron Man rank:diamond`

### `/meta [category] [role]`
View current meta and top heroes
- `category`: (Optional) What to display: Most Picked, Highest Win Rate, Most Banned, or Overview
- `role`: (Optional) Filter by role: Vanguard, Duelist, or Strategist

**Example:** `/meta category:overview role:duelist`

### `/track add <username> [channel]`
Start tracking a player for match notifications
- `username`: Player to track
- `channel`: (Optional) Channel for notifications (default: current channel)

**Example:** `/track add username:ProPlayer123 channel:#marvel-rivals`

### `/track remove <username>`
Stop tracking a player

**Example:** `/track remove username:ProPlayer123`

### `/track list`
View all tracked players in the current server

## 🔧 Configuration

### Update Intervals

You can customize how often the bot checks for new matches by setting the `PLAYER_UPDATE_INTERVAL` in your `.env` file (in minutes):

```env
PLAYER_UPDATE_INTERVAL=5  # Check every 5 minutes (default)
```

## 📁 Project Structure

```
marvel-rivals-bot/
├── src/
│   ├── commands/          # Slash command files
│   │   ├── player.js
│   │   ├── matches.js
│   │   ├── leaderboard.js
│   │   ├── hero.js
│   │   ├── meta.js
│   │   └── track.js
│   ├── services/          # API and tracking services
│   │   ├── marvelRivalsAPI.js
│   │   └── trackingService.js
│   ├── index.js           # Main bot file
│   └── deploy-commands.js # Command deployment script
├── data/                  # Tracked players data (auto-generated)
├── .env                   # Configuration (you create this)
├── .env.example           # Configuration template
├── package.json
└── README.md
```

## 🐛 Troubleshooting

### Commands not appearing in Discord
- Make sure you ran `npm run deploy`
- If using GUILD_ID, commands should appear instantly
- For global deployment, wait up to 1 hour
- Try kicking and re-inviting the bot

### "Missing Access" or Permission Errors
- Make sure the bot has these permissions in your server:
  - Send Messages
  - Embed Links
  - Read Message History
- Check channel-specific permissions

### API Errors
- Verify your Marvel Rivals API key is correct
- Check if you've hit rate limits (free tier has limits)
- Make sure the player username is spelled correctly

### Tracking not working
- Ensure the bot has stayed online
- Check the `data/tracked_players.json` file exists
- Verify the notification channel still exists and bot has access

## 🔐 API Rate Limits

The Marvel Rivals API has rate limits depending on your plan:
- **Free**: Limited requests per hour
- **Premium**: Higher rate limits and additional features

Monitor your usage at [marvelrivalsapi.com/dashboard](https://marvelrivalsapi.com/dashboard)

## 📝 Notes

- This bot uses an unofficial API and may be subject to changes
- Player data updates may have delays depending on the API
- Some features may require a premium API key
- The bot stores tracked player data locally in `data/tracked_players.json`

## 🤝 Support

If you encounter issues:
1. Check the [Marvel Rivals API Documentation](https://docs.marvelrivalsapi.com/)
2. Verify your configuration in `.env`
3. Check bot console logs for error messages
4. Ensure your API key is valid and has sufficient quota

## 📄 License

MIT License - feel free to modify and use for your own servers!

## 🙏 Credits

- Marvel Rivals API: [marvelrivalsapi.com](https://marvelrivalsapi.com)
- Discord.js: [discord.js.org](https://discord.js.org)
- Game: Marvel Rivals by NetEase Games

---

**Disclaimer**: This is an unofficial bot and is not affiliated with NetEase Games or Marvel Entertainment.
