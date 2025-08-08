import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { ServerSettings, insertServerSettingsSchema } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";

interface AdminTabProps {
  serverSettings?: ServerSettings;
}

export function AdminTab({ serverSettings }: AdminTabProps) {
  const [broadcastMessage, setBroadcastMessage] = useState("");
  const { toast } = useToast();

  const form = useForm({
    resolver: zodResolver(insertServerSettingsSchema),
    defaultValues: {
      motd: serverSettings?.motd || "Welcome to MCServer!",
      maxPlayers: serverSettings?.maxPlayers || 20,
      whitelistEnabled: serverSettings?.whitelistEnabled || false,
      pvpEnabled: serverSettings?.pvpEnabled || true,
      version: serverSettings?.version || "1.20.1",
      port: serverSettings?.port || 19132,
      ip: serverSettings?.ip || "mc.server.com",
      isOnline: serverSettings?.isOnline || true,
      currentPlayers: serverSettings?.currentPlayers || 0,
    }
  });

  const serverControlMutation = useMutation({
    mutationFn: (action: 'start' | 'stop' | 'restart' | 'reload') => 
      apiRequest("POST", `/api/server/${action}`),
    onSuccess: (_, action) => {
      toast({
        title: "Server action completed",
        description: `Server ${action} command executed successfully`,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/server/settings"] });
    }
  });

  const settingsMutation = useMutation({
    mutationFn: (data: any) => 
      apiRequest("PUT", "/api/server/settings", data),
    onSuccess: () => {
      toast({
        title: "Settings saved",
        description: "Server settings have been updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/server/settings"] });
    }
  });

  const broadcastMutation = useMutation({
    mutationFn: (message: string) => 
      apiRequest("POST", "/api/server/broadcast", { message }),
    onSuccess: () => {
      toast({
        title: "Broadcast sent",
        description: "Message has been sent to all players",
      });
      setBroadcastMessage("");
    }
  });

  const onSubmit = (data: any) => {
    settingsMutation.mutate(data);
  };

  const handleBroadcast = () => {
    if (broadcastMessage.trim()) {
      broadcastMutation.mutate(broadcastMessage);
    }
  };

  return (
    <div className="space-y-4">
      {/* Server Controls */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Server Controls</h3>
        <div className="space-y-3">
          <div className="flex space-x-2">
            <button
              className="minecraft-btn bg-mc-green pixel-border flex-1 p-2 text-xs font-pixel"
              onClick={() => serverControlMutation.mutate('start')}
              disabled={serverControlMutation.isPending}
              data-testid="button-start-server"
            >
              ▶️ Start
            </button>
            <button
              className="minecraft-btn bg-mc-red pixel-border flex-1 p-2 text-xs font-pixel"
              onClick={() => serverControlMutation.mutate('stop')}
              disabled={serverControlMutation.isPending}
              data-testid="button-stop-server"
            >
              ⏹️ Stop
            </button>
            <button
              className="minecraft-btn bg-mc-gold pixel-border flex-1 p-2 text-xs font-pixel"
              onClick={() => serverControlMutation.mutate('reload')}
              disabled={serverControlMutation.isPending}
              data-testid="button-reload-server"
            >
              🔄 Reload
            </button>
          </div>
        </div>
      </div>

      {/* Server Settings */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Server Settings</h3>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-3">
            <FormField
              control={form.control}
              name="motd"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs text-gray-300">MOTD</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      className="bg-mc-stone pixel-border p-2 text-white text-xs"
                      data-testid="input-motd"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="maxPlayers"
              render={({ field }) => (
                <FormItem>
                  <FormLabel className="text-xs text-gray-300">Max Players</FormLabel>
                  <FormControl>
                    <Input
                      {...field}
                      type="number"
                      min={1}
                      max={100}
                      className="bg-mc-stone pixel-border p-2 text-white text-xs"
                      data-testid="input-max-players"
                    />
                  </FormControl>
                </FormItem>
              )}
            />

            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-300">Whitelist Enabled</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={form.watch("whitelistEnabled")}
                  onChange={(e) => form.setValue("whitelistEnabled", e.target.checked)}
                  className="sr-only"
                  data-testid="toggle-whitelist"
                />
                <div 
                  className="w-10 h-6 bg-mc-stone pixel-border cursor-pointer"
                  onClick={() => form.setValue("whitelistEnabled", !form.watch("whitelistEnabled"))}
                >
                  <div className={`w-4 h-4 bg-mc-green pixel-border m-1 transition-transform transform ${
                    form.watch("whitelistEnabled") ? 'translate-x-4' : 'translate-x-0'
                  }`}></div>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs text-gray-300">PvP Enabled</span>
              <div className="relative">
                <input
                  type="checkbox"
                  checked={form.watch("pvpEnabled")}
                  onChange={(e) => form.setValue("pvpEnabled", e.target.checked)}
                  className="sr-only"
                  data-testid="toggle-pvp"
                />
                <div 
                  className="w-10 h-6 bg-mc-stone pixel-border cursor-pointer"
                  onClick={() => form.setValue("pvpEnabled", !form.watch("pvpEnabled"))}
                >
                  <div className={`w-4 h-4 bg-mc-green pixel-border m-1 transition-transform transform ${
                    form.watch("pvpEnabled") ? 'translate-x-4' : 'translate-x-0'
                  }`}></div>
                </div>
              </div>
            </div>

            <button
              type="submit"
              className="minecraft-btn bg-mc-green pixel-border w-full p-2 text-xs font-pixel mt-4"
              disabled={settingsMutation.isPending}
              data-testid="button-save-settings"
            >
              💾 Save Settings
            </button>
          </form>
        </Form>
      </div>

      {/* Broadcast Message */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Broadcast Message</h3>
        <div className="space-y-3">
          <Textarea
            placeholder="Enter your message..."
            value={broadcastMessage}
            onChange={(e) => setBroadcastMessage(e.target.value)}
            className="w-full bg-mc-stone pixel-border p-2 text-white text-xs placeholder-gray-400 h-20 resize-none"
            data-testid="input-broadcast-message"
          />
          <button
            className="minecraft-btn bg-mc-gold pixel-border w-full p-2 text-xs font-pixel"
            onClick={handleBroadcast}
            disabled={broadcastMutation.isPending || !broadcastMessage.trim()}
            data-testid="button-send-broadcast"
          >
            📢 Send Broadcast
          </button>
        </div>
      </div>
    </div>
  );
}
