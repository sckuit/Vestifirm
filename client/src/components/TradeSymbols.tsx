import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { TradeSymbol } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, TrendingUp } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function TradeSymbols() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [symbol, setSymbol] = useState("");
  const [name, setName] = useState("");
  const [exchange, setExchange] = useState("NASDAQ");
  const { toast } = useToast();

  // Fetch trade symbols
  const { data: symbols = [], isLoading } = useQuery<TradeSymbol[]>({
    queryKey: ["/api/trade-symbols"],
  });

  // Create trade symbol mutation
  const createSymbolMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/trade-symbols", {
        symbol: symbol.toUpperCase(),
        name,
        exchange,
        addedBy: null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trade-symbols"] });
      setDialogOpen(false);
      setSymbol("");
      setName("");
      setExchange("NASDAQ");
      toast({
        title: "Success",
        description: "Trade symbol added successfully",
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

  // Delete trade symbol mutation
  const deleteSymbolMutation = useMutation({
    mutationFn: async (symbolId: string) => {
      return await apiRequest("DELETE", `/api/trade-symbols/${symbolId}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/trade-symbols"] });
      toast({
        title: "Success",
        description: "Trade symbol removed successfully",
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
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Trade Symbols</h1>
          <p className="text-muted-foreground">Manage available stocks and assets for trading</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-add-symbol">
              <Plus className="w-4 h-4 mr-2" />
              Add Symbol
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Add Trade Symbol</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="symbol">Symbol</Label>
                <Input
                  id="symbol"
                  data-testid="input-symbol"
                  placeholder="e.g., AAPL"
                  value={symbol}
                  onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                />
              </div>
              <div>
                <Label htmlFor="name">Company Name</Label>
                <Input
                  id="name"
                  data-testid="input-name"
                  placeholder="e.g., Apple Inc."
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </div>
              <div>
                <Label htmlFor="exchange">Exchange</Label>
                <Input
                  id="exchange"
                  data-testid="input-exchange"
                  placeholder="e.g., NASDAQ"
                  value={exchange}
                  onChange={(e) => setExchange(e.target.value.toUpperCase())}
                />
              </div>
              <Button
                className="w-full"
                data-testid="button-create-symbol"
                onClick={() => createSymbolMutation.mutate()}
                disabled={!symbol || !name || createSymbolMutation.isPending}
              >
                Add Symbol
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-primary" />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Total Symbols
                </p>
                <p className="text-2xl font-semibold font-mono tabular-nums">{symbols.length}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Available Symbols</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading symbols...</p>
          ) : symbols.length === 0 ? (
            <p className="text-muted-foreground">No trade symbols available. Add one to get started.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
              {symbols.map((sym) => (
                <div
                  key={sym.id}
                  data-testid={`symbol-${sym.id}`}
                  className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-mono font-bold text-lg">{sym.symbol}</p>
                      <Badge variant="outline" className="text-xs">{sym.exchange}</Badge>
                    </div>
                    <p className="text-sm text-muted-foreground">{sym.name}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Added: {format(new Date(sym.createdAt), "MMM d, yyyy")}
                    </p>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    data-testid={`button-delete-${sym.id}`}
                    onClick={() => deleteSymbolMutation.mutate(sym.id)}
                    disabled={deleteSymbolMutation.isPending}
                  >
                    <Trash2 className="w-4 h-4 text-destructive" />
                  </Button>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
