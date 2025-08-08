import { ReactNode } from "react";

interface MinecraftContainerProps {
  children: ReactNode;
}

export function MinecraftContainer({ children }: MinecraftContainerProps) {
  return (
    <div className="max-w-md mx-auto bg-mc-slate min-h-screen relative overflow-hidden">
      {children}
    </div>
  );
}
