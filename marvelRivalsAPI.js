import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

class MarvelRivalsAPI {
  constructor() {
    this.apiKey = process.env.MARVEL_RIVALS_API_KEY;
    this.baseURL = process.env.API_BASE_URL || 'https://marvelrivalsapi.com/api/v1';
    this.v2BaseURL = process.env.API_V2_BASE_URL || 'https://marvelrivalsapi.com/api/v2';
    this.imageBaseURL = process.env.IMAGE_BASE_URL || 'https://marvelrivalsapi.com/rivals';
    
    this.client = axios.create({
      headers: {
        'x-api-key': this.apiKey
      }
    });
  }

  // Helper method to make API requests
  async makeRequest(url, params = {}) {
    try {
      const response = await this.client.get(url, { params });
      return response.data;
    } catch (error) {
      console.error('API Request Error:', error.response?.data || error.message);
      throw new Error(error.response?.data?.message || 'Failed to fetch data from Marvel Rivals API');
    }
  }

  // ========== PLAYER STATS ==========
  
  /**
   * Search for a player by username
   * @param {string} username - Player username
   * @returns {Promise<Object>} Player search results
   */
  async searchPlayer(username) {
    return this.makeRequest(`${this.baseURL}/player/search`, { username });
  }

  /**
   * Get player stats
   * @param {string} username - Player username
   * @param {string} season - Season (optional)
   * @returns {Promise<Object>} Player stats
   */
  async getPlayerStats(username, season = null) {
    const params = { username };
    if (season) params.season = season;
    return this.makeRequest(`${this.baseURL}/player/stats`, params);
  }

  /**
   * Get player stats (v2 endpoint)
   * @param {string} username - Player username
   * @returns {Promise<Object>} Player stats v2
   */
  async getPlayerStatsV2(username) {
    return this.makeRequest(`${this.v2BaseURL}/player/stats`, { username });
  }

  /**
   * Update player data (triggers a refresh)
   * @param {string} username - Player username
   * @returns {Promise<Object>} Update status
   */
  async updatePlayer(username) {
    return this.makeRequest(`${this.baseURL}/player/update`, { username });
  }

  /**
   * Get player leaderboard
   * @param {Object} options - Filter options (platform, rank, limit, offset)
   * @returns {Promise<Object>} Leaderboard data
   */
  async getPlayerLeaderboard(options = {}) {
    return this.makeRequest(`${this.v2BaseURL}/player/leaderboard`, options);
  }

  // ========== MATCH HISTORY ==========
  
  /**
   * Get player match history
   * @param {string} username - Player username
   * @param {number} limit - Number of matches to return
   * @returns {Promise<Object>} Match history
   */
  async getPlayerMatchHistory(username, limit = 10) {
    return this.makeRequest(`${this.baseURL}/player/matches`, { username, limit });
  }

  /**
   * Get player match history (v2 endpoint)
   * @param {string} username - Player username
   * @param {number} page - Page number
   * @param {number} limit - Results per page
   * @returns {Promise<Object>} Match history v2
   */
  async getPlayerMatchHistoryV2(username, page = 1, limit = 10) {
    return this.makeRequest(`${this.v2BaseURL}/player/matches`, { username, page, limit });
  }

  /**
   * Search for a specific match
   * @param {string} matchId - Match ID
   * @returns {Promise<Object>} Match details
   */
  async searchMatch(matchId) {
    return this.makeRequest(`${this.baseURL}/match/search`, { match_id: matchId });
  }

  // ========== HEROES ==========
  
  /**
   * Get list of all heroes
   * @returns {Promise<Object>} Heroes list
   */
  async getHeroes() {
    return this.makeRequest(`${this.baseURL}/heroes`);
  }

  /**
   * Search for a specific hero
   * @param {string} heroName - Hero name or ID
   * @returns {Promise<Object>} Hero details
   */
  async searchHero(heroName) {
    return this.makeRequest(`${this.baseURL}/hero/search`, { name: heroName });
  }

  /**
   * Get hero stats (pick rate, win rate, etc.)
   * @param {string} heroId - Hero ID
   * @param {Object} filters - Filters (rank, platform, season)
   * @returns {Promise<Object>} Hero stats
   */
  async getHeroStats(heroId, filters = {}) {
    return this.makeRequest(`${this.baseURL}/hero/stats`, { hero_id: heroId, ...filters });
  }

  /**
   * Get hero leaderboard (top players for a hero)
   * @param {string} heroId - Hero ID
   * @param {Object} options - Filter options
   * @returns {Promise<Object>} Hero leaderboard
   */
  async getHeroLeaderboard(heroId, options = {}) {
    return this.makeRequest(`${this.baseURL}/hero/leaderboard`, { hero_id: heroId, ...options });
  }

  // ========== MAPS ==========
  
  /**
   * Get list of all maps
   * @returns {Promise<Object>} Maps list
   */
  async getMaps() {
    return this.makeRequest(`${this.baseURL}/maps`);
  }

  /**
   * Search for a specific map
   * @param {string} mapName - Map name
   * @returns {Promise<Object>} Map details
   */
  async searchMap(mapName) {
    return this.makeRequest(`${this.baseURL}/map/search`, { name: mapName });
  }

  // ========== ACHIEVEMENTS ==========
  
  /**
   * Get list of achievements
   * @returns {Promise<Object>} Achievements list
   */
  async getAchievements() {
    return this.makeRequest(`${this.baseURL}/achievements`);
  }

  // ========== UTILITY METHODS ==========

  /**
   * Get full image URL
   * @param {string} imagePath - Partial image path from API
   * @returns {string} Full image URL
   */
  getImageURL(imagePath) {
    if (!imagePath) return null;
    if (imagePath.startsWith('http')) return imagePath;
    return `${this.imageBaseURL}${imagePath}`;
  }

  /**
   * Get formatted rank display
   * @param {Object} rankData - Rank data from API
   * @returns {string} Formatted rank string
   */
  formatRank(rankData) {
    if (!rankData) return 'Unranked';
    const { tier, division, points } = rankData;
    return `${tier} ${division} (${points} RP)`;
  }
}

export default new MarvelRivalsAPI();
