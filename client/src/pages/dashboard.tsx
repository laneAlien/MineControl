import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { MinecraftContainer } from "@/components/minecraft-ui";
import { HomeTab } from "@/components/tabs/home-tab";
import { PlayersTab } from "@/components/tabs/players-tab";
import { AdminTab } from "@/components/tabs/admin-tab";
import { BotTab } from "@/components/tabs/bot-tab";
import { DonateTab } from "@/components/tabs/donate-tab";
import { ServerSettings, BotSettings } from "@shared/schema";

type TabType = "home" | "players" | "admin" | "bot" | "donate";

export default function Dashboard() {
  const [activeTab, setActiveTab] = useState<TabType>("home");

  const { data: serverSettings } = useQuery<ServerSettings>({
    queryKey: ["/api/server/settings"]
  });

  const { data: botSettings } = useQuery<BotSettings>({
    queryKey: ["/api/bot/settings"]
  });

  const tabs = [
    { id: "home", label: "Home", icon: "🏠" },
    { id: "players", label: "Players", icon: "👥" },
    { id: "admin", label: "Admin", icon: "⚙️" },
    { id: "bot", label: "Bot", icon: "🤖" },
    { id: "donate", label: "Donate", icon: "❤️" },
  ] as const;

  return (
    <MinecraftContainer>
      {/* Header */}
      <header className="bg-mc-green pixel-border p-4 relative">
        <div className="absolute inset-0 grass-block opacity-20"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-mc-brown pixel-border flex items-center justify-center">
                <span className="text-white text-xs">🧱</span>
              </div>
              <div>
                <h1 className="font-pixel text-xs text-white" data-testid="app-title">MCServer</h1>
                <p className="text-xs text-green-200">Control Panel</p>
              </div>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-6 h-6 bg-mc-gold pixel-border flex items-center justify-center">
                <span className="text-white text-xs">🔔</span>
              </div>
              <div className="w-6 h-6 bg-mc-red pixel-border flex items-center justify-center">
                <span className="text-white text-xs font-pixel" data-testid="notification-count">3</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-mc-stone pixel-border">
        <div className="flex overflow-x-auto">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as TabType)}
              className={`flex-shrink-0 px-4 py-3 text-xs minecraft-btn ${
                activeTab === tab.id
                  ? "bg-mc-dark-green text-white"
                  : "bg-mc-stone text-gray-300"
              }`}
              data-testid={`tab-${tab.id}`}
            >
              <div className="text-center">
                <div className="mb-1">{tab.icon}</div>
                <div className="font-pixel">{tab.label}</div>
              </div>
            </button>
          ))}
        </div>
      </nav>

      {/* Main Content */}
      <main className="p-4 pb-20">
        {activeTab === "home" && <HomeTab serverSettings={serverSettings} />}
        {activeTab === "players" && <PlayersTab />}
        {activeTab === "admin" && <AdminTab serverSettings={serverSettings} />}
        {activeTab === "bot" && <BotTab botSettings={botSettings} />}
        {activeTab === "donate" && <DonateTab />}
      </main>

      {/* Floating Action Button */}
      <div className="fixed bottom-20 right-4">
        <button 
          className="minecraft-btn bg-mc-green pixel-border w-12 h-12 rounded-full flex items-center justify-center shadow-lg"
          data-testid="button-quick-console"
        >
          <span className="text-white">⌨️</span>
        </button>
      </div>
    </MinecraftContainer>
  );
}
