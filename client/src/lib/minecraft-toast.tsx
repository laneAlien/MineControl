import { useToast } from "@/hooks/use-toast";

export function useMinecraftToast() {
  const { toast } = useToast();

  const showMinecraftToast = (message: string, type: 'success' | 'error' | 'warning' | 'info' = 'info') => {
    const variants = {
      success: { variant: 'default' as const, className: 'creeper-notification bg-mc-green' },
      error: { variant: 'destructive' as const, className: 'bg-mc-red' },
      warning: { variant: 'default' as const, className: 'bg-mc-gold text-black' },
      info: { variant: 'default' as const, className: 'bg-mc-stone' }
    };

    toast({
      description: message,
      ...variants[type],
      duration: 3000,
    });
  };

  return { showMinecraftToast };
}
