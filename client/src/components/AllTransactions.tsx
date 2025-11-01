import { useQuery } from "@tanstack/react-query";
import { useState } from "react";
import type { Transaction, User, AppSettings } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, TrendingUp, DollarSign } from "lucide-react";
import { format } from "date-fns";
import TransactionDetailModal from "./TransactionDetailModal";

type EnrichedTransaction = Transaction & {
  ownerName?: string;
  creatorName?: string;
};

export default function AllTransactions() {
  const [selectedTransaction, setSelectedTransaction] = useState<EnrichedTransaction | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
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

  // Calculate summaries from actual transaction data (approved, pending, exclude rejected)
  const approvedTransactions = transactions.filter(t => t.status === "approved");
  const pendingTransactions = transactions.filter(t => t.status === "pending");
  const rejectedTransactions = transactions.filter(t => t.status === "rejected");
  
  const depositSummary = {
    approved: approvedTransactions
      .filter(t => t.type === "deposit")
      .reduce((acc, t) => ({
        count: acc.count + 1,
        total: acc.total + parseFloat(t.amount)
      }), { count: 0, total: 0 }),
    pending: pendingTransactions
      .filter(t => t.type === "deposit")
      .reduce((acc, t) => ({
        count: acc.count + 1,
        total: acc.total + parseFloat(t.amount)
      }), { count: 0, total: 0 })
  };

  const withdrawalSummary = {
    approved: approvedTransactions
      .filter(t => t.type === "withdrawal")
      .reduce((acc, t) => ({
        count: acc.count + 1,
        total: acc.total + Math.abs(parseFloat(t.amount))
      }), { count: 0, total: 0 }),
    pending: pendingTransactions
      .filter(t => t.type === "withdrawal")
      .reduce((acc, t) => ({
        count: acc.count + 1,
        total: acc.total + Math.abs(parseFloat(t.amount))
      }), { count: 0, total: 0 })
  };

  const tradeSummary = {
    approved: approvedTransactions
      .filter(t => t.type === "trade")
      .reduce((acc, t) => ({
        count: acc.count + 1,
        total: acc.total + Math.abs(parseFloat(t.amount))
      }), { count: 0, total: 0 }),
    pending: pendingTransactions
      .filter(t => t.type === "trade")
      .reduce((acc, t) => ({
        count: acc.count + 1,
        total: acc.total + Math.abs(parseFloat(t.amount))
      }), { count: 0, total: 0 })
  };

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

  const handleTransactionClick = (transaction: EnrichedTransaction) => {
    setSelectedTransaction(transaction);
    setIsModalOpen(true);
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
            <div className="space-y-2">
              <div>
                <div className="text-2xl font-semibold text-green-600" data-testid="text-deposits-approved-total">
                  ${depositSummary.approved.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground" data-testid="text-deposits-approved-count">
                  {depositSummary.approved.count} approved
                </p>
              </div>
              {depositSummary.pending.count > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-deposits-pending-total">
                    ${depositSummary.pending.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground" data-testid="text-deposits-pending-count">
                    {depositSummary.pending.count} pending
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-withdrawals-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
            <ArrowUp className="w-4 h-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <div className="text-2xl font-semibold text-red-600" data-testid="text-withdrawals-approved-total">
                  ${withdrawalSummary.approved.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground" data-testid="text-withdrawals-approved-count">
                  {withdrawalSummary.approved.count} approved
                </p>
              </div>
              {withdrawalSummary.pending.count > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-withdrawals-pending-total">
                    ${withdrawalSummary.pending.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground" data-testid="text-withdrawals-pending-count">
                    {withdrawalSummary.pending.count} pending
                  </p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card data-testid="card-trades-summary">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 gap-2">
            <CardTitle className="text-sm font-medium">Total Trades</CardTitle>
            <TrendingUp className="w-4 h-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div>
                <div className="text-2xl font-semibold text-blue-600" data-testid="text-trades-approved-total">
                  ${tradeSummary.approved.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </div>
                <p className="text-xs text-muted-foreground" data-testid="text-trades-approved-count">
                  {tradeSummary.approved.count} approved
                </p>
              </div>
              {tradeSummary.pending.count > 0 && (
                <div className="pt-2 border-t">
                  <div className="text-sm font-medium text-muted-foreground" data-testid="text-trades-pending-total">
                    ${tradeSummary.pending.total.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </div>
                  <p className="text-xs text-muted-foreground" data-testid="text-trades-pending-count">
                    {tradeSummary.pending.count} pending
                  </p>
                </div>
              )}
            </div>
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
                  className="flex items-center justify-between p-4 rounded-md border hover-elevate cursor-pointer"
                  onClick={() => handleTransactionClick(transaction)}
                >
                  <div className="flex items-center gap-4 flex-1">
                    <div className="flex items-center justify-center w-10 h-10 rounded-full bg-muted">
                      {getTransactionIcon(transaction.type)}
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <p className="font-medium capitalize">{transaction.type}</p>
                        {transaction.symbol && (
                          <Badge variant="outline" className="font-mono">
                            {transaction.symbol}
                          </Badge>
                        )}
                        {getStatusBadge(transaction.status)}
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

      {/* Transaction Detail Modal */}
      <TransactionDetailModal
        transaction={selectedTransaction}
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
      />
    </div>
  );
}
