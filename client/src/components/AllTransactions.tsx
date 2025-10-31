import { useQuery } from "@tanstack/react-query";
import type { Transaction, User, AppSettings } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, TrendingUp, DollarSign } from "lucide-react";
import { format } from "date-fns";

type EnrichedTransaction = Transaction & {
  ownerName?: string;
  creatorName?: string;
};

export default function AllTransactions() {
  // Fetch current user to check role
  const { data: currentUser } = useQuery<User>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch all transactions (with enriched data for admin/manager)
  const { data: transactions = [], isLoading } = useQuery<EnrichedTransaction[]>({
    queryKey: ["/api/transactions"],
  });

  // Fetch app settings to get platform revenue rate
  const { data: appSettings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
  });

  const isAdminOrManager = currentUser?.role === "admin" || currentUser?.role === "manager";

  // Calculate platform fee based on transaction type and amount
  const calculatePlatformFee = (type: string, amount: string): number => {
    const platformRate = appSettings?.platformRevenueRate ? parseFloat(appSettings.platformRevenueRate) : 2.5;
    
    // Only calculate fees for deposits and withdrawals
    if (type === "deposit" || type === "withdrawal") {
      const transactionAmount = Math.abs(parseFloat(amount));
      return (transactionAmount * platformRate) / 100;
    }
    return 0;
  };

  // Sort transactions by date (newest first)
  const sortedTransactions = [...transactions].sort((a, b) => 
    new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
  );

  // Calculate summaries from actual transaction data (approved only)
  const approvedTransactions = transactions.filter(t => t.status === "approved");
  
  const depositSummary = approvedTransactions
    .filter(t => t.type === "deposit")
    .reduce((acc, t) => ({
      count: acc.count + 1,
      total: acc.total + parseFloat(t.amount)
    }), { count: 0, total: 0 });

  const withdrawalSummary = approvedTransactions
    .filter(t => t.type === "withdrawal")
    .reduce((acc, t) => ({
      count: acc.count + 1,
      total: acc.total + Math.abs(parseFloat(t.amount))
    }), { count: 0, total: 0 });

  const tradeSummary = approvedTransactions
    .filter(t => t.type === "trade")
    .reduce((acc, t) => ({
      count: acc.count + 1,
      total: acc.total + Math.abs(parseFloat(t.amount))
    }), { count: 0, total: 0 });

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDown className="w-4 h-4 text-green-600" />;
      case "withdrawal":
        return <ArrowUp className="w-4 h-4 text-red-600" />;
      case "trade":
        return <TrendingUp className="w-4 h-4 text-blue-600" />;
      default:
        return null;
    }
  };

  const getAmountColor = (type: string) => {
    switch (type) {
      case "deposit":
        return "text-green-600";
      case "withdrawal":
        return "text-red-600";
      case "trade":
        return "text-blue-600";
      default:
        return "text-foreground";
    }
  };

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Transaction History</h1>
        <p className="text-muted-foreground">
          View all your deposits, withdrawals, and trades
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card data-testid="card-deposits-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
            <ArrowDown className="w-4 h-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-green-600" data-testid="text-deposits-total">
              ${depositSummary.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-deposits-count">
              {depositSummary.count} {depositSummary.count === 1 ? 'transaction' : 'transactions'}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-withdrawals-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
            <ArrowUp className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-red-600" data-testid="text-withdrawals-total">
              ${withdrawalSummary.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-withdrawals-count">
              {withdrawalSummary.count} {withdrawalSummary.count === 1 ? 'transaction' : 'transactions'}
            </p>
          </CardContent>
        </Card>

        <Card data-testid="card-trades-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-semibold text-blue-600" data-testid="text-trades-total">
              ${tradeSummary.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground mt-1" data-testid="text-trades-count">
              {tradeSummary.count} {tradeSummary.count === 1 ? 'trade' : 'trades'}
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>All Transactions ({transactions.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading transactions...</p>
          ) : transactions.length === 0 ? (
            <p className="text-muted-foreground">
              No transactions yet. Create your first transaction to get started.
            </p>
          ) : (
            <div className="space-y-3">
              {sortedTransactions.map((transaction) => (
                <div
                  key={transaction.id}
                  data-testid={`transaction-${transaction.id}`}
                  className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <p className="font-medium capitalize">{transaction.type}</p>
                        {transaction.symbol && (
                          <Badge variant="outline" className="font-mono">
                            {transaction.symbol}
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">
                        {format(new Date(transaction.transactionDate), "MMM d, yyyy 'at' h:mm a")}
                      </p>
                      {isAdminOrManager && transaction.ownerName && (
                        <p className="text-sm text-muted-foreground">
                          User: {transaction.ownerName}
                          {transaction.createdBy && transaction.creatorName !== transaction.ownerName && (
                            <span className="text-xs ml-2">
                              (created by {transaction.creatorName})
                            </span>
                          )}
                        </p>
                      )}
                      {transaction.description && (
                        <p className="text-sm text-muted-foreground">{transaction.description}</p>
                      )}
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-semibold font-mono ${getAmountColor(transaction.type)}`}>
                      {parseFloat(transaction.amount) >= 0 ? "+" : ""}
                      ${Math.abs(parseFloat(transaction.amount)).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                    {(() => {
                      const fee = calculatePlatformFee(transaction.type, transaction.amount);
                      return fee > 0 && (
                        <p className="text-xs text-muted-foreground">
                          Platform Fee: ${fee.toLocaleString(undefined, {
                            minimumFractionDigits: 2,
                            maximumFractionDigits: 2,
                          })}
                        </p>
                      );
                    })()}
                    <p className="text-sm text-muted-foreground">
                      Balance: $
                      {parseFloat(transaction.balanceAfter).toLocaleString(undefined, {
                        minimumFractionDigits: 2,
                        maximumFractionDigits: 2,
                      })}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
