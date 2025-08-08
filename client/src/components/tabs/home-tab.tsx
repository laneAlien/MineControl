import { useQuery } from "@tanstack/react-query";
import { ServerSettings, Activity } from "@shared/schema";

interface HomeTabProps {
  serverSettings?: ServerSettings;
}

export function HomeTab({ serverSettings }: HomeTabProps) {
  const { data: activities } = useQuery<Activity[]>({
    queryKey: ["/api/activities"]
  });

  const loadPercentage = serverSettings 
    ? Math.round((serverSettings.currentPlayers / serverSettings.maxPlayers) * 100)
    : 0;

  return (
    <div className="space-y-4">
      {/* Server Status Card */}
      <div className="bg-mc-dark-green pixel-border p-4 block-container grass-block relative">
        <div className="absolute inset-0 grass-block opacity-20"></div>
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-3">
            <h2 className="font-pixel text-xs text-white">Server Status</h2>
            <div className={`w-3 h-3 rounded-full mining-loader ${
              serverSettings?.isOnline ? 'bg-mc-green' : 'bg-mc-red'
            }`} data-testid="server-status-indicator"></div>
          </div>
          
          <div className="space-y-2">
            <div className="flex justify-between items-center">
              <span className="text-xs">Status:</span>
              <span 
                className={`text-xs font-pixel ${
                  serverSettings?.isOnline ? 'text-mc-green' : 'text-mc-red'
                }`}
                data-testid="text-server-status"
              >
                {serverSettings?.isOnline ? 'ONLINE' : 'OFFLINE'}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs">Players:</span>
              <span className="text-xs text-white" data-testid="text-player-count">
                {serverSettings?.currentPlayers || 0}/{serverSettings?.maxPlayers || 20}
              </span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-xs">Version:</span>
              <span className="text-xs text-gray-300" data-testid="text-server-version">
                {serverSettings?.version || '1.20.1'}
              </span>
            </div>
            
            {/* Player count progress bar */}
            <div className="mt-3">
              <div className="text-xs mb-1">Server Load</div>
              <div className="w-full bg-mc-stone pixel-border h-4 relative overflow-hidden">
                <div 
                  className="health-bar h-full pixel-border transition-all duration-300" 
                  style={{ width: `${loadPercentage}%` }}
                  data-testid="server-load-bar"
                ></div>
                <div className="absolute inset-0 flex items-center justify-center">
                  <span className="text-xs font-pixel text-white" data-testid="text-server-load">
                    {loadPercentage}%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Quick Actions</h3>
        <div className="grid grid-cols-2 gap-2">
          <button 
            className="minecraft-btn bg-mc-brown pixel-border p-3 text-xs"
            data-testid="button-broadcast"
          >
            <div className="text-center">
              <div className="mb-1">📢</div>
              <div className="font-pixel">Broadcast</div>
            </div>
          </button>
          <button 
            className="minecraft-btn bg-mc-red pixel-border p-3 text-xs"
            data-testid="button-restart"
          >
            <div className="text-center">
              <div className="mb-1">🔄</div>
              <div className="font-pixel">Restart</div>
            </div>
          </button>
          <button 
            className="minecraft-btn bg-mc-gold pixel-border p-3 text-xs"
            data-testid="button-console"
          >
            <div className="text-center">
              <div className="mb-1">⌨️</div>
              <div className="font-pixel">Console</div>
            </div>
          </button>
          <button 
            className="minecraft-btn bg-mc-dark-green pixel-border p-3 text-xs"
            data-testid="button-settings"
          >
            <div className="text-center">
              <div className="mb-1">🔧</div>
              <div className="font-pixel">Settings</div>
            </div>
          </button>
        </div>
      </div>

      {/* Recent Activity */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Recent Activity</h3>
        <div className="space-y-2">
          {activities && activities.length > 0 ? (
            activities.slice(0, 5).map((activity) => (
              <div key={activity.id} className="flex items-center space-x-2 text-xs" data-testid={`activity-${activity.id}`}>
                <div className={`w-2 h-2 rounded-full ${
                  activity.type === 'join' ? 'bg-mc-green' :
                  activity.type === 'achievement' ? 'bg-mc-gold' : 'bg-mc-red'
                }`}></div>
                <span className="text-gray-300">{activity.message}</span>
                <span className="text-gray-500 ml-auto">
                  {new Date(activity.timestamp!).toLocaleTimeString()}
                </span>
              </div>
            ))
          ) : (
            <div className="text-xs text-gray-400 text-center py-4">No recent activity</div>
          )}
        </div>
      </div>

      {/* Server Info */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Server Info</h3>
        <div className="space-y-2 text-xs">
          <div className="flex justify-between">
            <span className="text-gray-300">MOTD:</span>
            <span className="text-white text-right" data-testid="text-server-motd">
              {serverSettings?.motd || 'Welcome to MCServer!'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-300">IP:</span>
            <span className="text-mc-green font-pixel" data-testid="text-server-ip">
              {serverSettings?.ip || 'mc.server.com'}
            </span>
          </div>
          <div className="flex justify-between">
            <span className="text-gray-300">Port:</span>
            <span className="text-white" data-testid="text-server-port">
              {serverSettings?.port || 19132}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
