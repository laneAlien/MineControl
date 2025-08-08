import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { BotSettings } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BotTabProps {
  botSettings?: BotSettings;
}

export function BotTab({ botSettings }: BotTabProps) {
  const [showToken, setShowToken] = useState(false);
  const { toast } = useToast();

  const testBotMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/bot/test"),
    onSuccess: () => {
      toast({
        title: "Bot test successful",
        description: "Telegram bot connection is working properly",
      });
    },
    onError: () => {
      toast({
        title: "Bot test failed",
        description: "Could not connect to Telegram bot",
        variant: "destructive",
      });
    }
  });

  const commands = [
    { command: "/status", description: "Get server status" },
    { command: "/players", description: "List online players" },
    { command: "/broadcast [message]", description: "Send message to all players" },
    { command: "/whitelist [add/remove] [player]", description: "Manage whitelist" },
  ];

  return (
    <div className="space-y-4">
      {/* Telegram Bot Status */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Telegram Bot Status</h3>
        <div className="space-y-2">
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-300">Bot Status:</span>
            <span 
              className={`text-xs font-pixel ${
                botSettings?.isConnected ? 'text-mc-green' : 'text-mc-red'
              }`}
              data-testid="text-bot-status"
            >
              {botSettings?.isConnected ? 'CONNECTED' : 'DISCONNECTED'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-300">Bot Username:</span>
            <span className="text-xs text-white" data-testid="text-bot-username">
              {botSettings?.username || '@mcserver_bot'}
            </span>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-xs text-gray-300">Active Chats:</span>
            <span className="text-xs text-white" data-testid="text-bot-active-chats">
              {botSettings?.activeChats || 0}
            </span>
          </div>
        </div>
      </div>

      {/* Bot Configuration */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Bot Configuration</h3>
        <div className="space-y-3">
          <div>
            <label className="text-xs text-gray-300 mb-1 block">Bot Token</label>
            <div className="flex">
              <input
                type={showToken ? "text" : "password"}
                value={botSettings?.token || "Not configured"}
                className="flex-1 bg-mc-stone pixel-border p-2 text-white text-xs"
                readOnly
                data-testid="input-bot-token"
              />
              <button
                className="minecraft-btn bg-mc-brown pixel-border px-3 ml-2"
                onClick={() => setShowToken(!showToken)}
                data-testid="button-toggle-token"
              >
                <span className="text-xs">{showToken ? '🙈' : '👁️'}</span>
              </button>
            </div>
          </div>

          <div>
            <label className="text-xs text-gray-300 mb-1 block">Webhook URL</label>
            <input
              type="text"
              value={botSettings?.webhookUrl || "Not configured"}
              className="w-full bg-mc-stone pixel-border p-2 text-white text-xs"
              readOnly
              data-testid="input-webhook-url"
            />
          </div>

          <button
            className="minecraft-btn bg-mc-green pixel-border w-full p-2 text-xs font-pixel"
            onClick={() => testBotMutation.mutate()}
            disabled={testBotMutation.isPending}
            data-testid="button-test-bot"
          >
            🤖 Test Bot Connection
          </button>
        </div>
      </div>

      {/* Bot Commands */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Available Commands</h3>
        <div className="space-y-2 text-xs">
          {commands.map((cmd, index) => (
            <div key={index} className="bg-mc-stone pixel-border p-2" data-testid={`command-${index}`}>
              <div className="text-mc-green font-pixel">{cmd.command}</div>
              <div className="text-gray-300">{cmd.description}</div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
