import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import type { Transaction, TradeSymbol, User } from "@shared/schema";
import MetricCard from "./MetricCard";
import TransactionTable from "./TransactionTable";
import PortfolioChart from "./PortfolioChart";
import TransactionDetailModal from "./TransactionDetailModal";
import PositionDetailModal from "./PositionDetailModal";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle, Activity, Clock, CheckCircle, BarChart3, Hash, ArrowLeft, User as UserIcon } from "lucide-react";

export default function UserPortfolioView() {
  const [selectedTransaction, setSelectedTransaction] = useState<Transaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedSymbol, setSelectedSymbol] = useState<string | null>(null);
  const [isPositionModalOpen, setIsPositionModalOpen] = useState(false);

  // Extract userId from hash (format: #user-portfolio-{userId})
  const [urlUserId, setUrlUserId] = useState(() => {
    const hash = window.location.hash.replace('#', '');
    return hash.split("user-portfolio-")[1] || "";
  });

  // Update userId when hash changes
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      const userId = hash.split("user-portfolio-")[1] || "";
      setUrlUserId(userId);
    };

    window.addEventListener('hashchange', handleHashChange);
    // Also check on mount in case hash is already set
    handleHashChange();

    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Fetch user info
  const { data: user, isLoading: userLoading } = useQuery<User>({
    queryKey: [`/api/users/${urlUserId}`],
    enabled: !!urlUserId,
  });

  // Fetch user transactions
  const { data: transactions = [], isLoading: transactionsLoading } = useQuery<Transaction[]>({
    queryKey: [`/api/users/${urlUserId}/transactions`],
    enabled: !!urlUserId,
  });

  // Fetch user analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<{
    portfolioCount: number;
    totalDeposits: number;
    totalWithdrawals: number;
    currentBalance: number;
    balanceChangePercent: number;
    totalTransactions: number;
    pendingTransactions: number;
    approvedTrades: number;
    pendingDepositsCount: number;
    pendingDepositsAmount: number;
    pendingWithdrawalsCount: number;
    pendingWithdrawalsAmount: number;
    pendingTradesCount: number;
    pendingTradesAmount: number;
  }>({
    queryKey: [`/api/users/${urlUserId}/analytics`],
    enabled: !!urlUserId,
  });

  // Fetch trade symbols
  const { data: tradeSymbols = [] } = useQuery<TradeSymbol[]>({
    queryKey: ["/api/trade-symbols"],
  });

  // Debug logging
  console.log("UserPortfolioView Debug:", {
    urlUserId,
    hasUser: !!user,
    hasAnalytics: !!analytics,
    userLoading,
    transactionsLoading,
    analyticsLoading,
    user,
    analytics
  });

  // Recent transactions (last 5)
  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime())
    .slice(0, 5);

  // Generate chart data from transactions (last 5 data points)
  const chartData = transactions.length > 0
    ? [...transactions]
        .sort((a, b) => new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime())
        .slice(-5)
        .map((t) => ({
          date: new Date(t.transactionDate).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
          value: parseFloat(t.balanceAfter),
        }))
    : [{ date: "No data", value: 0 }];

  // Calculate trading positions
  const approvedTrades = transactions.filter(t => t.type === "trade" && t.status === "approved");
  const tradesBySymbol = approvedTrades.reduce((acc, trade) => {
    const symbol = trade.symbol || "";
    if (!acc[symbol]) {
      acc[symbol] = [];
    }
    acc[symbol].push(trade);
    return acc;
  }, {} as Record<string, Transaction[]>);

  const positions = Object.entries(tradesBySymbol).map(([symbol, trades]) => ({
    symbol,
    tradeCount: trades.length,
    totalAmount: trades.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0),
  }));

  const metrics = [
    { 
      label: "Current Balance", 
      value: `$${(analytics?.currentBalance || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: { 
        value: `${analytics?.balanceChangePercent ? (analytics.balanceChangePercent > 0 ? '+' : '') + analytics.balanceChangePercent.toFixed(1) : '0.0'}%`, 
        positive: (analytics?.balanceChangePercent || 0) >= 0 
      },
      icon: Wallet
    },
    { 
      label: "Total Deposits", 
      value: `$${(analytics?.totalDeposits || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: analytics?.pendingDepositsCount 
        ? { value: `${analytics.pendingDepositsCount} pending`, positive: true }
        : undefined,
      icon: ArrowDownCircle
    },
    { 
      label: "Total Withdrawals", 
      value: `$${(analytics?.totalWithdrawals || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: analytics?.pendingWithdrawalsCount 
        ? { value: `${analytics.pendingWithdrawalsCount} pending`, positive: false }
        : undefined,
      icon: ArrowUpCircle
    },
  ];

  // Add Approved Trades metric if user has trading enabled
  if (user?.tradingEnabled) {
    metrics.push({ 
      label: "Approved Trades", 
      value: `$${(analytics?.approvedTrades || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      delta: analytics?.pendingTradesCount 
        ? { value: `${analytics.pendingTradesCount} pending`, positive: true }
        : undefined,
      icon: TrendingUp
    });
  }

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

  // Filter trades for selected symbol (cast to any to avoid type issues)
  const selectedSymbolTrades = selectedSymbol
    ? transactions.filter(t => t.type === "trade" && t.symbol === selectedSymbol) as any[]
    : [];

  const getRoleBadgeVariant = (role: string) => {
    switch (role) {
      case "admin": return "default";
      case "manager": return "secondary";
      case "user": return "outline";
      default: return "outline";
    }
  };

  if (userLoading || transactionsLoading || analyticsLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading user portfolio...</div>
      </div>
    );
  }

  if (!user || !analytics) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">User not found</div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header with back button and user info */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => { window.location.hash = "financials"; }}
          data-testid="button-back"
        >
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center w-12 h-12 rounded-full bg-primary/10">
            <UserIcon className="w-6 h-6 text-primary" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-3xl font-semibold" data-testid="text-user-name">{user.name}</h1>
              <Badge variant={getRoleBadgeVariant(user.role)} data-testid="badge-user-role">
                {user.role}
              </Badge>
              {user.tradingEnabled && (
                <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200 dark:bg-green-950 dark:text-green-300 dark:border-green-800">
                  Trading Enabled
                </Badge>
              )}
            </div>
            <p className="text-muted-foreground" data-testid="text-user-email">{user.email}</p>
          </div>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className={`grid gap-4 ${user.tradingEnabled ? 'md:grid-cols-4' : 'md:grid-cols-3'}`}>
        {metrics.map((metric, index) => (
          <MetricCard key={index} {...metric} />
        ))}
      </div>

      {/* Portfolio Chart */}
      <PortfolioChart data={chartData} title={`${user.name}'s Portfolio Growth`} />

      {/* Transaction Summary Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold" data-testid="text-total-transactions">
              {analytics?.totalTransactions || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pending Approvals</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-orange-600" data-testid="text-pending-transactions">
              {analytics?.pendingTransactions || 0}
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Approved</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600" data-testid="text-approved-transactions">
              {(analytics?.totalTransactions || 0) - (analytics?.pendingTransactions || 0)}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Recent Transactions */}
      <div>
        <h2 className="text-xl font-semibold mb-4">Recent Transactions</h2>
        <TransactionTable 
          transactions={recentTransactions}
          onTransactionClick={handleTransactionClick}
        />
      </div>

      {/* Footer: Trading Positions and Symbols */}
      {user.tradingEnabled && (
        <div className="grid gap-6 md:grid-cols-2">
          {/* Trading Positions */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Trading Positions</h2>
            <Card>
              <CardContent className="p-6">
                {positions.length === 0 ? (
                  <p className="text-muted-foreground text-center py-4" data-testid="text-no-positions">
                    No trading positions yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {positions.map((position) => (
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

          {/* Available Symbols List */}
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
        </div>
      )}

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
