import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface TradeRequestDialogProps {
  currentBalance?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export default function TradeRequestDialog({ currentBalance = 0, open, onOpenChange }: TradeRequestDialogProps) {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [quantity, setQuantity] = useState("");
  const [pricePerShare, setPricePerShare] = useState("");
  const [direction, setDirection] = useState<"buy" | "sell">("buy");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  // Use provided state or local state
  const isOpen = open !== undefined ? open : dialogOpen;
  const setIsOpen = onOpenChange !== undefined ? onOpenChange : setDialogOpen;

  // Calculate total amount (negative for buy = cash out, positive for sell = cash in)
  const totalAmount = quantity && pricePerShare 
    ? (parseFloat(quantity) * parseFloat(pricePerShare)) * (direction === "buy" ? -1 : 1)
    : 0;

  // Create trade request mutation
  const createTradeMutation = useMutation({
    mutationFn: async () => {
      const balanceAfter = currentBalance + totalAmount;

      return await apiRequest("POST", "/api/transactions", {
        portfolioId: null,
        type: "trade",
        amount: totalAmount.toString(),
        symbol: symbol.toUpperCase(),
        balanceAfter: balanceAfter.toString(),
        description,
        transactionDate: new Date().toISOString(),
        // Trade-specific fields
        quantity,
        pricePerShare,
        direction,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolios"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/user"] });
      setIsOpen(false);
      setSymbol("");
      setQuantity("");
      setPricePerShare("");
      setDirection("buy");
      setDescription("");
      toast({
        title: "Success",
        description: "Trade request submitted successfully. Awaiting approval.",
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button data-testid="button-request-trade">
          <Plus className="w-4 h-4 mr-2" />
          Request Trade
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Request Trade</DialogTitle>
        </DialogHeader>
        <div className="space-y-4 pt-4">
          <div>
            <Label htmlFor="trade-symbol">Stock Symbol</Label>
            <Input
              id="trade-symbol"
              data-testid="input-trade-symbol"
              placeholder="e.g., AAPL"
              value={symbol}
              onChange={(e) => setSymbol(e.target.value.toUpperCase())}
            />
          </div>

          <div>
            <Label htmlFor="direction">Direction</Label>
            <Select value={direction} onValueChange={(value) => setDirection(value as "buy" | "sell")}>
              <SelectTrigger data-testid="select-trade-direction">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="buy">Buy</SelectItem>
                <SelectItem value="sell">Sell</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label htmlFor="quantity">Quantity</Label>
              <Input
                id="quantity"
                data-testid="input-trade-quantity"
                type="number"
                step="0.0001"
                placeholder="100"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
              />
            </div>
            <div>
              <Label htmlFor="pricePerShare">Price per Share ($)</Label>
              <Input
                id="pricePerShare"
                data-testid="input-trade-price"
                type="number"
                step="0.01"
                placeholder="150.00"
                value={pricePerShare}
                onChange={(e) => setPricePerShare(e.target.value)}
              />
            </div>
          </div>

          {totalAmount !== 0 && (
            <div className="p-4 rounded-md bg-muted">
              <p className="text-sm font-medium">
                Total Amount: {" "}
                <span className={`font-mono ${totalAmount >= 0 ? 'text-primary' : 'text-destructive'}`}>
                  {totalAmount >= 0 ? '+' : ''}${Math.abs(totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {direction === "buy" ? "This will decrease your balance" : "This will increase your balance"} when approved
              </p>
            </div>
          )}

          <div>
            <Label htmlFor="trade-description">Description (Optional)</Label>
            <Input
              id="trade-description"
              data-testid="input-trade-description"
              placeholder="Note about this trade"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <Button
            className="w-full"
            data-testid="button-submit-trade"
            onClick={() => createTradeMutation.mutate()}
            disabled={!symbol || !quantity || !pricePerShare || createTradeMutation.isPending}
          >
            {createTradeMutation.isPending ? "Submitting..." : "Submit Trade Request"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
