import { 
  type User, 
  type InsertUser,
  type Player,
  type InsertPlayer,
  type ServerSettings,
  type InsertServerSettings,
  type Activity,
  type InsertActivity,
  type BotSettings,
  type InsertBotSettings,
  type Donation,
  type InsertDonation
} from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Users
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;

  // Players
  getPlayers(): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
  getPlayerByUuid(uuid: string): Promise<Player | undefined>;
  createPlayer(player: InsertPlayer): Promise<Player>;
  updatePlayer(id: string, player: Partial<Player>): Promise<Player>;
  kickPlayer(id: string): Promise<void>;
  banPlayer(id: string): Promise<void>;

  // Server Settings
  getServerSettings(): Promise<ServerSettings>;
  updateServerSettings(settings: InsertServerSettings): Promise<ServerSettings>;

  // Activities
  getActivities(): Promise<Activity[]>;
  createActivity(activity: InsertActivity): Promise<Activity>;

  // Bot Settings
  getBotSettings(): Promise<BotSettings>;
  updateBotSettings(settings: InsertBotSettings): Promise<BotSettings>;

  // Donations
  getDonations(): Promise<Donation[]>;
  createDonation(donation: InsertDonation): Promise<Donation>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private players: Map<string, Player>;
  private serverSettings: ServerSettings;
  private activities: Map<string, Activity>;
  private botSettings: BotSettings;
  private donations: Map<string, Donation>;

  constructor() {
    this.users = new Map();
    this.players = new Map();
    this.activities = new Map();
    this.donations = new Map();
    
    // Initialize with default settings
    this.serverSettings = {
      id: "main",
      motd: "Welcome to MCServer!",
      maxPlayers: 20,
      whitelistEnabled: false,
      pvpEnabled: true,
      version: "1.20.1",
      port: 19132,
      ip: "mc.server.com",
      isOnline: true,
      currentPlayers: 0,
    };

    this.botSettings = {
      id: "main",
      token: process.env.TELEGRAM_BOT_TOKEN || null,
      username: "@mcserver_bot",
      isConnected: false,
      activeChats: 0,
      webhookUrl: process.env.TELEGRAM_WEBHOOK_URL || null,
    };

    // Initialize with some sample data
    this.initializeSampleData();
  }

  private initializeSampleData() {
    // Sample players
    const samplePlayers = [
      {
        uuid: "550e8400-e29b-41d4-a716-446655440000",
        username: "Steve",
        nickname: "Steve",
        rank: "admin",
        playtime: 3000, // 50 hours
        kills: 45,
        deaths: 12,
        diamonds: 89,
        isOnline: true,
        lastSeen: new Date(),
        joinedAt: new Date(Date.now() - 86400000 * 30), // 30 days ago
      },
      {
        uuid: "550e8400-e29b-41d4-a716-446655440001", 
        username: "Alex",
        nickname: "Alex",
        rank: "moderator",
        playtime: 1800, // 30 hours
        kills: 32,
        deaths: 8,
        diamonds: 56,
        isOnline: true,
        lastSeen: new Date(),
        joinedAt: new Date(Date.now() - 86400000 * 15), // 15 days ago
      },
      {
        uuid: "550e8400-e29b-41d4-a716-446655440002",
        username: "Notch", 
        nickname: "Notch",
        rank: "player",
        playtime: 720, // 12 hours
        kills: 15,
        deaths: 20,
        diamonds: 23,
        isOnline: false,
        lastSeen: new Date(Date.now() - 3600000), // 1 hour ago
        joinedAt: new Date(Date.now() - 86400000 * 7), // 7 days ago
      }
    ];

    samplePlayers.forEach(player => {
      const id = randomUUID();
      this.players.set(id, { ...player, id });
    });

    // Sample activities
    const sampleActivities = [
      {
        type: "join",
        playerUuid: "550e8400-e29b-41d4-a716-446655440000",
        message: "Steve joined the game",
        timestamp: new Date(Date.now() - 120000), // 2 minutes ago
      },
      {
        type: "achievement",
        playerUuid: "550e8400-e29b-41d4-a716-446655440001",
        message: "Alex found diamonds!",
        timestamp: new Date(Date.now() - 300000), // 5 minutes ago
      },
      {
        type: "death",
        playerUuid: "550e8400-e29b-41d4-a716-446655440002",
        message: "Notch was slain by Creeper",
        timestamp: new Date(Date.now() - 480000), // 8 minutes ago
      }
    ];

    sampleActivities.forEach(activity => {
      const id = randomUUID();
      this.activities.set(id, { ...activity, id });
    });

    // Update current player count
    this.serverSettings.currentPlayers = Array.from(this.players.values()).filter(p => p.isOnline).length;
  }

  // Users
  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find(
      (user) => user.username === username,
    );
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  // Players
  async getPlayers(): Promise<Player[]> {
    return Array.from(this.players.values()).sort((a, b) => 
      new Date(b.joinedAt!).getTime() - new Date(a.joinedAt!).getTime()
    );
  }

  async getPlayer(id: string): Promise<Player | undefined> {
    return this.players.get(id);
  }

  async getPlayerByUuid(uuid: string): Promise<Player | undefined> {
    return Array.from(this.players.values()).find(p => p.uuid === uuid);
  }

  async createPlayer(insertPlayer: InsertPlayer): Promise<Player> {
    const id = randomUUID();
    const player: Player = { 
      ...insertPlayer, 
      id,
      joinedAt: new Date()
    };
    this.players.set(id, player);
    
    // Update current player count
    this.serverSettings.currentPlayers = Array.from(this.players.values()).filter(p => p.isOnline).length;
    
    return player;
  }

  async updatePlayer(id: string, playerUpdate: Partial<Player>): Promise<Player> {
    const player = this.players.get(id);
    if (!player) {
      throw new Error("Player not found");
    }
    
    const updatedPlayer = { ...player, ...playerUpdate };
    this.players.set(id, updatedPlayer);
    
    // Update current player count
    this.serverSettings.currentPlayers = Array.from(this.players.values()).filter(p => p.isOnline).length;
    
    return updatedPlayer;
  }

  async kickPlayer(id: string): Promise<void> {
    const player = this.players.get(id);
    if (player) {
      await this.updatePlayer(id, { isOnline: false, lastSeen: new Date() });
      await this.createActivity({
        type: "kick",
        playerUuid: player.uuid,
        message: `${player.username} was kicked from the server`
      });
    }
  }

  async banPlayer(id: string): Promise<void> {
    const player = this.players.get(id);
    if (player) {
      await this.updatePlayer(id, { isOnline: false, lastSeen: new Date() });
      await this.createActivity({
        type: "ban",
        playerUuid: player.uuid,
        message: `${player.username} was banned from the server`
      });
    }
  }

  // Server Settings
  async getServerSettings(): Promise<ServerSettings> {
    return this.serverSettings;
  }

  async updateServerSettings(settings: InsertServerSettings): Promise<ServerSettings> {
    this.serverSettings = { ...this.serverSettings, ...settings };
    return this.serverSettings;
  }

  // Activities
  async getActivities(): Promise<Activity[]> {
    return Array.from(this.activities.values()).sort((a, b) => 
      new Date(b.timestamp!).getTime() - new Date(a.timestamp!).getTime()
    );
  }

  async createActivity(insertActivity: InsertActivity): Promise<Activity> {
    const id = randomUUID();
    const activity: Activity = { 
      ...insertActivity, 
      id,
      timestamp: new Date()
    };
    this.activities.set(id, activity);
    return activity;
  }

  // Bot Settings
  async getBotSettings(): Promise<BotSettings> {
    return this.botSettings;
  }

  async updateBotSettings(settings: InsertBotSettings): Promise<BotSettings> {
    this.botSettings = { ...this.botSettings, ...settings };
    return this.botSettings;
  }

  // Donations
  async getDonations(): Promise<Donation[]> {
    return Array.from(this.donations.values()).sort((a, b) => 
      new Date(b.createdAt!).getTime() - new Date(a.createdAt!).getTime()
    );
  }

  async createDonation(insertDonation: InsertDonation): Promise<Donation> {
    const id = randomUUID();
    const donation: Donation = { 
      ...insertDonation, 
      id,
      createdAt: new Date()
    };
    this.donations.set(id, donation);
    return donation;
  }
}

export const storage = new MemStorage();
