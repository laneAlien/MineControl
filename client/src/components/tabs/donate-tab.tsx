import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

export function DonateTab() {
  const [customAmount, setCustomAmount] = useState("");
  const { toast } = useToast();

  const donationMutation = useMutation({
    mutationFn: ({ amount, tier, isRecurring }: { amount: number; tier?: string; isRecurring: boolean }) => 
      apiRequest("POST", "/api/donations", { amount, tier, isRecurring }),
    onSuccess: () => {
      toast({
        title: "Payment initiated",
        description: "Redirecting to payment processor...",
      });
    }
  });

  const tiers = [
    {
      id: "bronze",
      name: "Bronze Supporter",
      price: 5,
      icon: "🥉",
      color: "bg-mc-brown",
      textColor: "text-white",
      buttonColor: "bg-mc-gold",
      perks: [
        "Custom chat color",
        "Priority queue access", 
        "Bronze rank badge"
      ]
    },
    {
      id: "silver", 
      name: "Silver Supporter",
      price: 10,
      icon: "🥈",
      color: "bg-mc-stone",
      textColor: "text-white",
      buttonColor: "bg-mc-gold",
      perks: [
        "All Bronze perks",
        "/fly command",
        "Silver rank badge",
        "Extra home points (5)"
      ]
    },
    {
      id: "gold",
      name: "Gold Supporter", 
      price: 20,
      icon: "🥇",
      color: "bg-mc-gold",
      textColor: "text-black",
      buttonColor: "bg-black",
      perks: [
        "All Silver perks",
        "/tp command", 
        "Gold rank badge",
        "Extra home points (10)",
        "Access to VIP area"
      ]
    }
  ];

  const paymentMethods = [
    { id: "paypal", name: "PayPal", icon: "💳", color: "text-blue-400" },
    { id: "stripe", name: "Credit/Debit Card", icon: "💳", color: "text-white" },
    { id: "crypto", name: "Cryptocurrency", icon: "₿", color: "text-yellow-400" }
  ];

  const handleTierSubscription = (tier: typeof tiers[0]) => {
    donationMutation.mutate({
      amount: tier.price * 100, // Convert to cents
      tier: tier.id,
      isRecurring: true
    });
  };

  const handleOneTimeDonation = (amount: number) => {
    donationMutation.mutate({
      amount: amount * 100, // Convert to cents
      isRecurring: false
    });
  };

  const handleCustomDonation = () => {
    const amount = parseFloat(customAmount);
    if (amount && amount > 0) {
      handleOneTimeDonation(amount);
      setCustomAmount("");
    }
  };

  return (
    <div className="space-y-4">
      {/* Support Tiers */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Support Tiers</h3>
        
        {tiers.map((tier) => (
          <div key={tier.id} className={`${tier.color} pixel-border p-3 mb-3 last:mb-0`}>
            <div className="flex justify-between items-center mb-2">
              <h4 className={`font-pixel text-xs ${tier.textColor}`}>
                {tier.icon} {tier.name}
              </h4>
              <span className={`text-xs font-pixel ${tier.id === 'gold' ? 'text-black' : 'text-mc-gold'}`}>
                ${tier.price}/month
              </span>
            </div>
            <div className={`text-xs space-y-1 ${tier.id === 'gold' ? 'text-gray-800' : 'text-gray-300'}`}>
              {tier.perks.map((perk, index) => (
                <div key={index} data-testid={`perk-${tier.id}-${index}`}>• {perk}</div>
              ))}
            </div>
            <button
              className={`minecraft-btn ${tier.buttonColor} pixel-border w-full p-2 text-xs font-pixel mt-2 ${
                tier.id === 'gold' ? 'text-mc-gold' : 'text-black'
              }`}
              onClick={() => handleTierSubscription(tier)}
              disabled={donationMutation.isPending}
              data-testid={`button-subscribe-${tier.id}`}
            >
              Choose {tier.name.split(' ')[0]}
            </button>
          </div>
        ))}
      </div>

      {/* One-time Donations */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">One-time Support</h3>
        <div className="grid grid-cols-3 gap-2 mb-3">
          {[5, 10, 25].map((amount) => (
            <button
              key={amount}
              className="minecraft-btn bg-mc-green pixel-border p-2 text-xs font-pixel"
              onClick={() => handleOneTimeDonation(amount)}
              disabled={donationMutation.isPending}
              data-testid={`button-donate-${amount}`}
            >
              ${amount}
            </button>
          ))}
        </div>
        <div className="flex">
          <input
            type="number"
            placeholder="Custom amount"
            min="1"
            value={customAmount}
            onChange={(e) => setCustomAmount(e.target.value)}
            className="flex-1 bg-mc-stone pixel-border p-2 text-white text-xs placeholder-gray-400"
            data-testid="input-custom-amount"
          />
          <button
            className="minecraft-btn bg-mc-green pixel-border px-3 ml-2 text-xs font-pixel"
            onClick={handleCustomDonation}
            disabled={donationMutation.isPending || !customAmount}
            data-testid="button-custom-donate"
          >
            Donate
          </button>
        </div>
      </div>

      {/* Payment Methods */}
      <div className="bg-mc-slate pixel-border p-4">
        <h3 className="font-pixel text-xs text-white mb-3">Payment Methods</h3>
        <div className="space-y-2">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              className="minecraft-btn bg-mc-stone pixel-border w-full p-3 text-xs flex items-center justify-center"
              data-testid={`button-pay-${method.id}`}
            >
              <span className={`mr-2 ${method.color}`}>{method.icon}</span>
              <span className="font-pixel">{method.name}</span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
