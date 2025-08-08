import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  username: text("username").notNull().unique(),
  password: text("password").notNull(),
});

export const players = pgTable("players", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  uuid: varchar("uuid").notNull().unique(),
  username: text("username").notNull().unique(),
  nickname: text("nickname"),
  rank: text("rank").default("player"),
  playtime: integer("playtime").default(0), // in minutes
  kills: integer("kills").default(0),
  deaths: integer("deaths").default(0),
  diamonds: integer("diamonds").default(0),
  isOnline: boolean("is_online").default(false),
  lastSeen: timestamp("last_seen"),
  joinedAt: timestamp("joined_at").defaultNow(),
});

export const serverSettings = pgTable("server_settings", {
  id: varchar("id").primaryKey().default("main"),
  motd: text("motd").default("Welcome to MCServer!"),
  maxPlayers: integer("max_players").default(20),
  whitelistEnabled: boolean("whitelist_enabled").default(false),
  pvpEnabled: boolean("pvp_enabled").default(true),
  version: text("version").default("1.20.1"),
  port: integer("port").default(19132),
  ip: text("ip").default("mc.server.com"),
  isOnline: boolean("is_online").default(true),
  currentPlayers: integer("current_players").default(0),
});

export const activities = pgTable("activities", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  type: text("type").notNull(), // "join", "leave", "achievement", "death", etc.
  playerUuid: varchar("player_uuid"),
  message: text("message").notNull(),
  timestamp: timestamp("timestamp").defaultNow(),
});

export const botSettings = pgTable("bot_settings", {
  id: varchar("id").primaryKey().default("main"),
  token: text("token"),
  username: text("username").default("@mcserver_bot"),
  isConnected: boolean("is_connected").default(false),
  activeChats: integer("active_chats").default(0),
  webhookUrl: text("webhook_url"),
});

export const donations = pgTable("donations", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  playerUuid: varchar("player_uuid"),
  amount: integer("amount").notNull(), // in cents
  tier: text("tier"), // "bronze", "silver", "gold"
  isRecurring: boolean("is_recurring").default(false),
  status: text("status").default("pending"), // "pending", "completed", "failed"
  createdAt: timestamp("created_at").defaultNow(),
});

// Insert schemas
export const insertUserSchema = createInsertSchema(users).pick({
  username: true,
  password: true,
});

export const insertPlayerSchema = createInsertSchema(players).omit({
  id: true,
  joinedAt: true,
});

export const insertServerSettingsSchema = createInsertSchema(serverSettings).omit({
  id: true,
});

export const insertActivitySchema = createInsertSchema(activities).omit({
  id: true,
  timestamp: true,
});

export const insertBotSettingsSchema = createInsertSchema(botSettings).omit({
  id: true,
});

export const insertDonationSchema = createInsertSchema(donations).omit({
  id: true,
  createdAt: true,
});

// Types
export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export type InsertPlayer = z.infer<typeof insertPlayerSchema>;
export type Player = typeof players.$inferSelect;

export type InsertServerSettings = z.infer<typeof insertServerSettingsSchema>;
export type ServerSettings = typeof serverSettings.$inferSelect;

export type InsertActivity = z.infer<typeof insertActivitySchema>;
export type Activity = typeof activities.$inferSelect;

export type InsertBotSettings = z.infer<typeof insertBotSettingsSchema>;
export type BotSettings = typeof botSettings.$inferSelect;

export type InsertDonation = z.infer<typeof insertDonationSchema>;
export type Donation = typeof donations.$inferSelect;
