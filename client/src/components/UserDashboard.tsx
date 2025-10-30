import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Portfolio, Transaction } from "@shared/schema";
import MetricCard from "./MetricCard";
import TransactionTable from "./TransactionTable";
import PortfolioChart from "./PortfolioChart";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function UserDashboard() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<"deposit" | "withdrawal" | "trade">("deposit");
  const [amount, setAmount] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  // Fetch portfolios
  const { data: portfolios = [], isLoading: portfoliosLoading } = useQuery<Portfolio[]>({
    queryKey: ["/api/portfolios"],
  });

  // Fetch transactions
  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Fetch user analytics
  const { data: analytics } = useQuery<{
    portfolioCount: number;
    totalDeposits: number;
    totalWithdrawals: number;
    currentBalance: number;
    totalTransactions: number;
    deposits: number;
    withdrawals: number;
    trades: number;
  }>({
    queryKey: ["/api/analytics/user"],
  });

  // Calculate portfolio total value
  const portfolioValue = portfolios.reduce((sum, p) => sum + parseFloat(p.totalValue), 0);

  // Create transaction mutation
  const createTransactionMutation = useMutation({
    mutationFn: async () => {
      const portfolioId = portfolios[0]?.id || null;
      
      // Get the current balance from analytics or most recent transaction
      const currentBalance = analytics?.currentBalance || 
        (transactions.length > 0 ? parseFloat(transactions[0].balanceAfter) : 0);
      
      const amountNum = parseFloat(amount);
      const balanceAfter = transactionType === "deposit" 
        ? currentBalance + amountNum 
        : currentBalance - amountNum;

      return await apiRequest("POST", "/api/transactions", {
        portfolioId,
        type: transactionType,
        amount: transactionType === "withdrawal" ? `-${amount}` : amount,
        symbol: transactionType === "trade" ? symbol : null,
        balanceAfter: balanceAfter.toString(),
        description,
        transactionDate: new Date().toISOString(),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      queryClient.invalidateQueries({ queryKey: ["/api/portfolios"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/user"] });
      setDialogOpen(false);
      setAmount("");
      setSymbol("");
      setDescription("");
      toast({
        title: "Success",
        description: "Transaction created successfully",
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

  const metrics = [
    {
      label: "Current Balance",
      value: `$${(analytics?.currentBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: { value: "+12.5%", positive: true },
      icon: Wallet,
    },
    {
      label: "Total Deposits",
      value: `$${(analytics?.totalDeposits || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: { value: `${analytics?.deposits || 0} transactions`, positive: true },
      icon: ArrowDownCircle,
    },
    {
      label: "Total Withdrawals",
      value: `$${(analytics?.totalWithdrawals || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: { value: `${analytics?.withdrawals || 0} transactions`, positive: true },
      icon: ArrowUpCircle,
    },
    {
      label: "Total Trades",
      value: (analytics?.trades || 0).toString(),
      delta: { value: `${analytics?.totalTransactions || 0} total txns`, positive: true },
      icon: TrendingUp,
    },
  ];

  // Transform transactions for display
  const displayTransactions = transactions.slice(0, 5).map(t => ({
    id: t.id,
    date: new Date(t.transactionDate).toISOString().split('T')[0],
    type: t.type,
    amount: parseFloat(t.amount),
    balance: parseFloat(t.balanceAfter),
    symbol: t.symbol || undefined,
  }));

  // Generate chart data from transactions (last 5 data points)
  const chartData = transactions.length > 0
    ? transactions.slice(0, 5).reverse().map((t, idx) => ({
        date: new Date(t.transactionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
        value: parseFloat(t.balanceAfter),
      }))
    : [
        { date: "No data", value: 0 },
      ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Welcome back! Here's your portfolio overview.</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-transaction">
              <Plus className="w-4 h-4 mr-2" />
              New Transaction
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Transaction</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 pt-4">
              <div>
                <Label htmlFor="type">Type</Label>
                <Select value={transactionType} onValueChange={(value) => setTransactionType(value as any)}>
                  <SelectTrigger data-testid="select-transaction-type">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="deposit">Deposit</SelectItem>
                    <SelectItem value="withdrawal">Withdrawal</SelectItem>
                    <SelectItem value="trade">Trade</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="amount">Amount ($)</Label>
                <Input
                  id="amount"
                  data-testid="input-amount"
                  type="number"
                  step="0.01"
                  placeholder="1000.00"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                />
              </div>
              {transactionType === "trade" && (
                <div>
                  <Label htmlFor="symbol">Stock Symbol</Label>
                  <Input
                    id="symbol"
                    data-testid="input-symbol"
                    placeholder="e.g., AAPL"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value.toUpperCase())}
                  />
                </div>
              )}
              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Input
                  id="description"
                  data-testid="input-description"
                  placeholder="Note about this transaction"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>
              <Button
                className="w-full"
                data-testid="button-create-transaction"
                onClick={() => createTransactionMutation.mutate()}
                disabled={!amount || (transactionType === "trade" && !symbol) || createTransactionMutation.isPending}
              >
                Create Transaction
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      {portfoliosLoading || transactionsLoading ? (
        <Card>
          <CardContent className="p-6">
            <p className="text-muted-foreground">Loading your portfolio data...</p>
          </CardContent>
        </Card>
      ) : portfolios.length === 0 ? (
        <Card>
          <CardHeader>
            <CardTitle>No Portfolio Yet</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground mb-4">
              You haven't created a portfolio yet. Create one to start tracking your investments.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <PortfolioChart data={chartData} />
          </div>
          <div className="lg:col-span-1">
            <TransactionTable transactions={displayTransactions} title="Recent Activity" />
          </div>
        </div>
      )}
    </div>
  );
}
