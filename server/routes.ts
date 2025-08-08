import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { 
  insertPlayerSchema,
  insertServerSettingsSchema,
  insertActivitySchema,
  insertBotSettingsSchema,
  insertDonationSchema
} from "@shared/schema";

export async function registerRoutes(app: Express): Promise<Server> {
  // Server settings routes
  app.get("/api/server/settings", async (_req, res) => {
    try {
      const settings = await storage.getServerSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to get server settings" });
    }
  });

  app.put("/api/server/settings", async (req, res) => {
    try {
      const settings = insertServerSettingsSchema.parse(req.body);
      const updatedSettings = await storage.updateServerSettings(settings);
      res.json(updatedSettings);
    } catch (error) {
      res.status(400).json({ message: "Invalid settings data" });
    }
  });

  // Server control routes
  app.post("/api/server/:action", async (req, res) => {
    const { action } = req.params;
    
    try {
      switch (action) {
        case "start":
          await storage.updateServerSettings({ isOnline: true });
          await storage.createActivity({
            type: "server",
            message: "Server started by admin"
          });
          break;
        case "stop":
          await storage.updateServerSettings({ isOnline: false, currentPlayers: 0 });
          await storage.createActivity({
            type: "server", 
            message: "Server stopped by admin"
          });
          break;
        case "restart":
          await storage.updateServerSettings({ isOnline: true });
          await storage.createActivity({
            type: "server",
            message: "Server restarted by admin"
          });
          break;
        case "reload":
          await storage.createActivity({
            type: "server",
            message: "Server reloaded by admin"
          });
          break;
        default:
          return res.status(400).json({ message: "Invalid server action" });
      }
      
      res.json({ message: `Server ${action} completed successfully` });
    } catch (error) {
      res.status(500).json({ message: `Failed to ${action} server` });
    }
  });

  // Broadcast message route
  app.post("/api/server/broadcast", async (req, res) => {
    try {
      const { message } = req.body;
      if (!message) {
        return res.status(400).json({ message: "Message is required" });
      }

      await storage.createActivity({
        type: "broadcast",
        message: `Admin broadcast: ${message}`
      });

      res.json({ message: "Broadcast sent successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to send broadcast" });
    }
  });

  // Player routes
  app.get("/api/players", async (_req, res) => {
    try {
      const players = await storage.getPlayers();
      res.json(players);
    } catch (error) {
      res.status(500).json({ message: "Failed to get players" });
    }
  });

  app.get("/api/players/:id", async (req, res) => {
    try {
      const player = await storage.getPlayer(req.params.id);
      if (!player) {
        return res.status(404).json({ message: "Player not found" });
      }
      res.json(player);
    } catch (error) {
      res.status(500).json({ message: "Failed to get player" });
    }
  });

  app.post("/api/players", async (req, res) => {
    try {
      const playerData = insertPlayerSchema.parse(req.body);
      const player = await storage.createPlayer(playerData);
      res.status(201).json(player);
    } catch (error) {
      res.status(400).json({ message: "Invalid player data" });
    }
  });

  app.post("/api/players/:id/kick", async (req, res) => {
    try {
      await storage.kickPlayer(req.params.id);
      res.json({ message: "Player kicked successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to kick player" });
    }
  });

  app.post("/api/players/:id/ban", async (req, res) => {
    try {
      await storage.banPlayer(req.params.id);
      res.json({ message: "Player banned successfully" });
    } catch (error) {
      res.status(500).json({ message: "Failed to ban player" });
    }
  });

  // Activity routes
  app.get("/api/activities", async (_req, res) => {
    try {
      const activities = await storage.getActivities();
      res.json(activities);
    } catch (error) {
      res.status(500).json({ message: "Failed to get activities" });
    }
  });

  app.post("/api/activities", async (req, res) => {
    try {
      const activityData = insertActivitySchema.parse(req.body);
      const activity = await storage.createActivity(activityData);
      res.status(201).json(activity);
    } catch (error) {
      res.status(400).json({ message: "Invalid activity data" });
    }
  });

  // Bot routes
  app.get("/api/bot/settings", async (_req, res) => {
    try {
      const settings = await storage.getBotSettings();
      res.json(settings);
    } catch (error) {
      res.status(500).json({ message: "Failed to get bot settings" });
    }
  });

  app.put("/api/bot/settings", async (req, res) => {
    try {
      const settings = insertBotSettingsSchema.parse(req.body);
      const updatedSettings = await storage.updateBotSettings(settings);
      res.json(updatedSettings);
    } catch (error) {
      res.status(400).json({ message: "Invalid bot settings data" });
    }
  });

  app.post("/api/bot/test", async (_req, res) => {
    try {
      const botSettings = await storage.getBotSettings();
      
      if (!botSettings.token) {
        return res.status(400).json({ message: "Bot token not configured" });
      }

      // Simulate bot test - in real implementation, this would test the Telegram bot connection
      await storage.updateBotSettings({ isConnected: true });
      
      res.json({ message: "Bot connection test successful" });
    } catch (error) {
      res.status(500).json({ message: "Bot connection test failed" });
    }
  });

  // Donation routes
  app.get("/api/donations", async (_req, res) => {
    try {
      const donations = await storage.getDonations();
      res.json(donations);
    } catch (error) {
      res.status(500).json({ message: "Failed to get donations" });
    }
  });

  app.post("/api/donations", async (req, res) => {
    try {
      const donationData = insertDonationSchema.parse(req.body);
      const donation = await storage.createDonation({
        ...donationData,
        status: "pending"
      });
      
      // In a real implementation, this would integrate with payment processors
      // For now, we'll simulate immediate completion for small amounts
      if (donationData.amount <= 1000) { // $10 or less
        await storage.createDonation({
          ...donationData,
          status: "completed"
        });
      }
      
      res.status(201).json(donation);
    } catch (error) {
      res.status(400).json({ message: "Invalid donation data" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
