import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Player } from "@shared/schema";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function PlayersTab() {
  const [searchTerm, setSearchTerm] = useState("");
  const { toast } = useToast();

  const { data: players } = useQuery<Player[]>({
    queryKey: ["/api/players"]
  });

  const kickPlayerMutation = useMutation({
    mutationFn: (playerId: string) => 
      apiRequest("POST", `/api/players/${playerId}/kick`),
    onSuccess: () => {
      toast({
        title: "Player kicked",
        description: "Player has been removed from the server",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
    }
  });

  const banPlayerMutation = useMutation({
    mutationFn: (playerId: string) => 
      apiRequest("POST", `/api/players/${playerId}/ban`),
    onSuccess: () => {
      toast({
        title: "Player banned",
        description: "Player has been banned from the server",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/players"] });
    }
  });

  const onlinePlayers = players?.filter(p => p.isOnline) || [];
  const filteredPlayers = onlinePlayers.filter(player =>
    player.username.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getPlayerIcon = (rank: string) => {
    switch (rank) {
      case 'admin': return '👑';
      case 'moderator': return '🛡️';
      default: return '👤';
    }
  };

  return (
    <div className="space-y-4">
      {/* Player Search */}
      <div className="bg-mc-slate pixel-border p-4">
        <input
          type="text"
          placeholder="Search players..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full bg-mc-stone pixel-border p-2 text-white text-xs placeholder-gray-400"
          data-testid="input-player-search"
        />
      </div>

      {/* Online Players */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-mc-green mb-3">
          Online Players ({onlinePlayers.length})
        </h3>
        <div className="space-y-3">
          {filteredPlayers.length > 0 ? (
            filteredPlayers.map((player) => (
              <div 
                key={player.id} 
                className="flex items-center justify-between bg-mc-dark-green pixel-border p-2"
                data-testid={`player-${player.id}`}
              >
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-mc-brown pixel-border flex items-center justify-center">
                    <span className="text-white text-xs">{getPlayerIcon(player.rank || 'player')}</span>
                  </div>
                  <div>
                    <div className="text-xs font-pixel text-white" data-testid={`text-player-name-${player.id}`}>
                      {player.nickname || player.username}
                    </div>
                    <div className="text-xs text-green-200" data-testid={`text-player-playtime-${player.id}`}>
                      {Math.floor((player.playtime || 0) / 60)}h {(player.playtime || 0) % 60}m
                    </div>
                  </div>
                </div>
                <div className="flex space-x-1">
                  <button
                    className="minecraft-btn bg-mc-gold pixel-border w-6 h-6 flex items-center justify-center"
                    onClick={() => kickPlayerMutation.mutate(player.id)}
                    disabled={kickPlayerMutation.isPending}
                    data-testid={`button-kick-${player.id}`}
                  >
                    <span className="text-xs">👋</span>
                  </button>
                  <button
                    className="minecraft-btn bg-mc-red pixel-border w-6 h-6 flex items-center justify-center"
                    onClick={() => banPlayerMutation.mutate(player.id)}
                    disabled={banPlayerMutation.isPending}
                    data-testid={`button-ban-${player.id}`}
                  >
                    <span className="text-xs">🚫</span>
                  </button>
                </div>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 text-center py-4">
              {searchTerm ? 'No players found' : 'No players online'}
            </div>
          )}
        </div>
      </div>

      {/* Leaderboards */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Leaderboards</h3>
        <div className="space-y-2">
          {players && players.length > 0 ? (
            <>
              <div className="flex justify-between items-center text-xs">
                <span className="text-mc-gold">👑 Most Playtime:</span>
                <span className="text-white font-pixel" data-testid="text-leaderboard-playtime">
                  {players.sort((a, b) => (b.playtime || 0) - (a.playtime || 0))[0]?.username} 
                  ({Math.floor((players.sort((a, b) => (b.playtime || 0) - (a.playtime || 0))[0]?.playtime || 0) / 60)}h)
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-mc-red">⚔️ Most Kills:</span>
                <span className="text-white font-pixel" data-testid="text-leaderboard-kills">
                  {players.sort((a, b) => (b.kills || 0) - (a.kills || 0))[0]?.username} 
                  ({players.sort((a, b) => (b.kills || 0) - (a.kills || 0))[0]?.kills || 0})
                </span>
              </div>
              <div className="flex justify-between items-center text-xs">
                <span className="text-mc-green">💎 Most Diamonds:</span>
                <span className="text-white font-pixel" data-testid="text-leaderboard-diamonds">
                  {players.sort((a, b) => (b.diamonds || 0) - (a.diamonds || 0))[0]?.username} 
                  ({players.sort((a, b) => (b.diamonds || 0) - (a.diamonds || 0))[0]?.diamonds || 0})
                </span>
              </div>
            </>
          ) : (
            <div className="text-xs text-gray-400 text-center py-4">No player data available</div>
          )}
        </div>
      </div>
    </div>
  );
}
