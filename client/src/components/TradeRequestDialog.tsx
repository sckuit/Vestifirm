import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Plus, AlertCircle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Alert, AlertDescription } from "@/components/ui/alert";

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
  const [fundingSource, setFundingSource] = useState<"existing_balance" | "new_deposit">("existing_balance");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  // Use provided state or local state
  const isOpen = open !== undefined ? open : dialogOpen;
  const setIsOpen = onOpenChange !== undefined ? onOpenChange : setDialogOpen;

  // Calculate total amount (negative for buy = cash out, positive for sell = cash in)
  const totalAmount = quantity && pricePerShare 
    ? (parseFloat(quantity) * parseFloat(pricePerShare)) * (direction === "buy" ? -1 : 1)
    : 0;

  // Check if user has sufficient balance for existing balance funding
  const hasInsufficientBalance = direction === "buy" && 
    fundingSource === "existing_balance" && 
    totalAmount !== 0 && 
    currentBalance < Math.abs(totalAmount);

  // Create trade request mutation
  const createTradeMutation = useMutation({
    mutationFn: async () => {
      // Validate sufficient balance for existing balance funding
      if (hasInsufficientBalance) {
        throw new Error("Insufficient balance. Please use 'New Deposit' or add funds first.");
      }

      // Server calculates amount and balanceAfter - don't send them from client
      return await apiRequest("POST", "/api/transactions", {
        portfolioId: null,
        type: "trade",
        symbol: symbol.toUpperCase(),
        description,
        // Trade-specific fields
        quantity,
        pricePerShare,
        direction,
        fundingSource: direction === "buy" ? fundingSource : undefined,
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
      setFundingSource("existing_balance");
      setDescription("");
      
      const message = direction === "buy" && fundingSource === "new_deposit"
        ? "Trade request and deposit submitted. Both require separate approval."
        : "Trade request submitted successfully. Awaiting approval.";
      
      toast({
        title: "Success",
        description: message,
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

          {direction === "buy" && (
            <div>
              <Label>Funding Source</Label>
              <RadioGroup value={fundingSource} onValueChange={(value) => setFundingSource(value as "existing_balance" | "new_deposit")} data-testid="radio-funding-source">
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="existing_balance" id="existing_balance" data-testid="radio-existing-balance" />
                  <Label htmlFor="existing_balance" className="font-normal cursor-pointer">
                    Use Existing Balance (${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })})
                  </Label>
                </div>
                <div className="flex items-center space-x-2">
                  <RadioGroupItem value="new_deposit" id="new_deposit" data-testid="radio-new-deposit" />
                  <Label htmlFor="new_deposit" className="font-normal cursor-pointer">
                    New Deposit (will create separate deposit transaction)
                  </Label>
                </div>
              </RadioGroup>
            </div>
          )}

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

          {hasInsufficientBalance && (
            <Alert variant="destructive" data-testid="alert-insufficient-balance">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                Insufficient balance. You need ${Math.abs(totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} but only have ${currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}. 
                Please select "New Deposit" as funding source.
              </AlertDescription>
            </Alert>
          )}

          {totalAmount !== 0 && (
            <div className="p-4 rounded-md bg-muted">
              <p className="text-sm font-medium">
                Total Amount: {" "}
                <span className={`font-mono ${totalAmount >= 0 ? 'text-primary' : 'text-destructive'}`}>
                  {totalAmount >= 0 ? '+' : ''}${Math.abs(totalAmount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </span>
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                {direction === "buy" && fundingSource === "new_deposit"
                  ? "A deposit and trade transaction will be created. Both require admin/manager approval."
                  : direction === "buy" 
                  ? "This will decrease your balance when approved" 
                  : "This will increase your balance when approved"}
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
            disabled={!symbol || !quantity || !pricePerShare || createTradeMutation.isPending || hasInsufficientBalance}
          >
            {createTradeMutation.isPending ? "Submitting..." : "Submit Trade Request"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
