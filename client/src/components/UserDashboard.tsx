import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Portfolio, Transaction, TradeSymbol, User } from "@shared/schema";
import MetricCard from "./MetricCard";
import TransactionTable from "./TransactionTable";
import PortfolioChart from "./PortfolioChart";
import TradeRequestDialog from "./TradeRequestDialog";
import TransactionDetailModal from "./TransactionDetailModal";
import PositionDetailModal from "./PositionDetailModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, Plus, Activity, Clock, CheckCircle, BarChart3, Hash } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function UserDashboard() {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [transactionType, setTransactionType] = useState<"deposit" | "withdrawal" | "trade">("deposit");
  const [amount, setAmount] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [isPositionModalOpen, setIsPositionModalOpen] = useState(false);
  const { toast } = useToast();

  // Fetch current user
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/me"],
  });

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
    balanceChangePercent: number;
    totalTransactions: number;
    pendingTransactions: number;
    deposits: number;
    withdrawals: number;
    trades: number;
    pendingDepositsCount: number;
    pendingDepositsTotal: number;
    pendingWithdrawalsCount: number;
    pendingWithdrawalsTotal: number;
    pendingTradesCount: number;
  }>({
    queryKey: ["/api/analytics/user"],
  });

  // Fetch trade symbols
  const { data: tradeSymbols = [] } = useQuery<TradeSymbol[]>({
    queryKey: ["/api/trade-symbols"],
  });

  // Calculate portfolio total value
  const portfolioValue = portfolios.reduce((sum, p) => sum + parseFloat(p.totalValue), 0);

  // Calculate positions from trade transactions (approved only)
  const positions = transactions
    .filter(t => t.type === "trade" && t.status === "approved" && t.symbol)
    .reduce((acc, t) => {
      const symbol = t.symbol!;
      if (!acc[symbol]) {
        acc[symbol] = {
          symbol,
          totalAmount: 0,
          tradeCount: 0,
          transactions: []
        };
      }
      acc[symbol].totalAmount += parseFloat(t.amount);
      acc[symbol].tradeCount += 1;
      acc[symbol].transactions.push(t);
      return acc;
    }, {} as Record<string, { symbol: string; totalAmount: number; tradeCount: number; transactions: Transaction[] }>);

  const positionsList = Object.values(positions).sort((a, b) => b.totalAmount - a.totalAmount);

  // Get recent individual trades (approved only, most recent first)
  const recentTrades = transactions
    .filter(t => t.type === "trade" && t.status === "approved" && t.symbol)
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
    .slice(0, 10); // Show latest 10 trades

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

  // Current Balance metric (keep using MetricCard)
  const balanceMetric = {
    label: "Current Balance",
    value: `$${(analytics?.currentBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    delta: { 
      value: analytics?.balanceChangePercent !== undefined 
        ? `${analytics.balanceChangePercent >= 0 ? '+' : ''}${analytics.balanceChangePercent.toFixed(1)}%` 
        : "0%", 
      positive: (analytics?.balanceChangePercent || 0) >= 0 
    },
    icon: Wallet,
  };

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

  // Helper function for status badges
  const getStatusBadge = (status: string) => {
    switch (status) {
      case "approved":
        return <Badge variant="default" className="bg-green-600 hover:bg-green-700" data-testid="badge-status-approved">Approved</Badge>;
      case "pending":
        return <Badge variant="secondary" data-testid="badge-status-pending">Pending</Badge>;
      case "rejected":
        return <Badge variant="destructive" data-testid="badge-status-rejected">Rejected</Badge>;
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  // Handler for clicking transactions
  const handleTransactionClick = (transaction: Transaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
  };

  // Handler for clicking positions
  const handlePositionClick = (symbol: string) => {
    setSelectedSymbol(symbol);
    setIsPositionModalOpen(true);
  };

  // Filter trades for selected symbol (from all transactions, not just recent)
  const selectedSymbolTrades = selectedSymbol
    ? transactions.filter(t => t.type === "trade" && t.symbol === selectedSymbol)
    : [];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
          <p className="text-muted-foreground">Portfolio overview</p>
        </div>
        <div className="flex gap-2">
          <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
            <DialogTrigger asChild>
              <Button variant="outline" data-testid="button-new-transaction">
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
          {user?.tradingEnabled && (
            <TradeRequestDialog currentBalance={analytics?.currentBalance || 0} />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Current Balance - Keep using MetricCard */}
        <MetricCard {...balanceMetric} />

        {/* Total Deposits - Show approved and pending */}
        <Card data-testid="card-deposits-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
            <ArrowDownCircle className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <div className="text-2xl font-semibold text-green-600" data-testid="text-deposits-approved-total">
                  ${(analytics?.totalDeposits || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground" data-testid="text-deposits-approved-count">
                  {analytics?.deposits || 0} approved
                </p>
              </div>
              {(analytics?.pendingDepositsCount || 0) > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-deposits-pending-total">
                    ${(analytics?.pendingDepositsTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground" data-testid="text-deposits-pending-count">
                    {analytics?.pendingDepositsCount || 0} pending
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Total Withdrawals - Show approved and pending */}
        <Card data-testid="card-withdrawals-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
            <ArrowUpCircle className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <div className="text-2xl font-semibold text-red-600" data-testid="text-withdrawals-approved-total">
                  ${(analytics?.totalWithdrawals || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground" data-testid="text-withdrawals-approved-count">
                  {analytics?.withdrawals || 0} approved
                </p>
              </div>
              {(analytics?.pendingWithdrawalsCount || 0) > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-withdrawals-pending-total">
                    ${(analytics?.pendingWithdrawalsTotal || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground" data-testid="text-withdrawals-pending-count">
                    {analytics?.pendingWithdrawalsCount || 0} pending
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Total Trades - Show approved and pending */}
        <Card data-testid="card-trades-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <div className="text-2xl font-semibold text-blue-600" data-testid="text-trades-approved-count">
                  {analytics?.trades || 0}
                </div>
                <p className="text-xs text-muted-foreground">
                  approved trades
                </p>
              </div>
              {(analytics?.pendingTradesCount || 0) > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-trades-pending-count">
                    {analytics?.pendingTradesCount || 0}
                  </div>
                  <p className="text-xs text-muted-foreground">
                    pending trades
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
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

      {/* Dashboard Footer with Stats, Positions, and Symbols */}
      <div className="space-y-6 mt-6">
        {/* Stats Cards */}
        <div>
          <h2 className="text-xl font-semibold mb-4">Transaction Statistics</h2>
          <div className={`grid grid-cols-1 ${user?.tradingEnabled ? 'md:grid-cols-3' : 'md:grid-cols-2'} gap-4`}>
            {user?.tradingEnabled && (
              <Card data-testid="card-approved-trades">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                  <CardTitle className="text-sm font-medium">Approved Trades</CardTitle>
                  <Activity className="w-4 h-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-semibold" data-testid="text-approved-trades-count">
                    {analytics?.trades || 0}
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">
                    Total completed trades
                  </p>
                </CardContent>
              </Card>
            )}
            
            <Card data-testid="card-pending-transactions">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <CardTitle className="text-sm font-medium">Pending Transactions</CardTitle>
                <Clock className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold" data-testid="text-pending-transactions-count">
                  {analytics?.pendingTransactions || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  Awaiting approval
                </p>
              </CardContent>
            </Card>
            
            <Card data-testid="card-total-transactions">
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
                <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
                <CheckCircle className="w-4 h-4 text-muted-foreground" />
              </CardHeader>
              <CardContent>
                <div className="text-2xl font-semibold" data-testid="text-total-transactions-count">
                  {analytics?.totalTransactions || 0}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  All approved transactions
                </p>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Trades */}
        {user?.tradingEnabled && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Recent Trades</h2>
            <Card>
            <CardContent className="p-6">
              {recentTrades.length === 0 ? (
                <p className="text-muted-foreground text-center py-4" data-testid="text-no-recent-trades">
                  No trades yet. Request a trade to get started.
                </p>
              ) : (
                <div className="space-y-3">
                  {recentTrades.map((trade) => {
                    const totalValue = trade.quantity && trade.pricePerShare 
                      ? parseFloat(trade.quantity) * parseFloat(trade.pricePerShare)
                      : parseFloat(trade.amount);
                    
                    return (
                      <div
                        key={trade.id}
                        data-testid={`recent-trade-${trade.id}`}
                        className="flex items-center justify-between p-4 rounded-md border hover-elevate cursor-pointer"
                        onClick={() => handleTransactionClick(trade)}
                      >
                        <div className="flex items-center gap-4 flex-1">
                          <div className={`flex items-center justify-center w-10 h-10 rounded-md ${trade.direction === "buy" ? "bg-primary/10" : "bg-secondary/10"}`}>
                            <BarChart3 className={`w-5 h-5 ${trade.direction === "buy" ? "text-primary" : "text-secondary"}`} />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-1 flex-wrap">
                              <p className="font-semibold font-mono text-lg" data-testid={`text-trade-symbol-${trade.id}`}>
                                {trade.symbol}
                              </p>
                              {trade.direction && (
                                <Badge variant={trade.direction === "buy" ? "default" : "secondary"} className="capitalize">
                                  {trade.direction}
                                </Badge>
                              )}
                              {getStatusBadge(trade.status)}
                            </div>
                            <div className="flex items-center gap-3 text-sm text-muted-foreground">
                              {trade.quantity && (
                                <span>
                                  Qty: <span className="font-mono font-semibold">{parseFloat(trade.quantity).toLocaleString()}</span>
                                </span>
                              )}
                              {trade.pricePerShare && (
                                <span>
                                  @ <span className="font-mono font-semibold">${parseFloat(trade.pricePerShare).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                                </span>
                              )}
                              <span className="text-xs">
                                {new Date(trade.transactionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold font-mono" data-testid={`text-trade-value-${trade.id}`}>
                            ${Math.abs(totalValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Total Value
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        )}

        {/* Positions List */}
        {user?.tradingEnabled && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Trading Positions</h2>
            <Card>
            <CardContent className="p-6">
              {positionsList.length === 0 ? (
                <p className="text-muted-foreground text-center py-4" data-testid="text-no-positions">
                  No trading positions yet. Start trading to build your positions.
                </p>
              ) : (
                <div className="space-y-3">
                  {positionsList.map((position) => (
                    <div
                      key={position.symbol}
                      data-testid={`position-${position.symbol}`}
                      className="flex items-center justify-between p-4 rounded-md border hover-elevate cursor-pointer"
                      onClick={() => handlePositionClick(position.symbol)}
                    >
                      <div className="flex items-center gap-4">
                        <div className="flex items-center justify-center w-10 h-10 rounded-md bg-primary/10">
                          <BarChart3 className="w-5 h-5 text-primary" />
                        </div>
                        <div>
                          <p className="font-semibold font-mono text-lg" data-testid={`text-position-symbol-${position.symbol}`}>
                            {position.symbol}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            {position.tradeCount} {position.tradeCount === 1 ? 'trade' : 'trades'}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="font-semibold font-mono" data-testid={`text-position-amount-${position.symbol}`}>
                          ${position.totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                        <p className="text-sm text-muted-foreground">
                          Avg: ${(position.totalAmount / position.tradeCount).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        )}

        {/* Available Symbols List */}
        {user?.tradingEnabled && (
          <div>
            <h2 className="text-xl font-semibold mb-4">Available Trading Symbols</h2>
            <Card>
            <CardContent className="p-6">
              {tradeSymbols.length === 0 ? (
                <p className="text-muted-foreground text-center py-4" data-testid="text-no-symbols">
                  No trading symbols available yet.
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tradeSymbols.map((symbol) => (
                    <Badge
                      key={symbol.id}
                      variant="secondary"
                      data-testid={`symbol-${symbol.symbol}`}
                      className="px-3 py-1.5 font-mono text-sm"
                    >
                      <Hash className="w-3 h-3 mr-1" />
                      {symbol.symbol}
                      {symbol.name && (
                        <span className="ml-1 text-xs text-muted-foreground">
                          {symbol.name}
                        </span>
                      )}
                    </Badge>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
          </div>
        )}
      </div>

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />

      {/* Position Detail Modal */}
      <PositionDetailModal
        symbol={selectedSymbol}
        trades={selectedSymbolTrades}
        open={isPositionModalOpen}
        onOpenChange={setIsPositionModalOpen}
      />
    </div>
  );
}
