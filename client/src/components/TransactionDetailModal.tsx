import type { Transaction } from "@shared/schema";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { ArrowDown, ArrowUp, TrendingUp } from "lucide-react";
import { format } from "date-fns";

interface TransactionDetailModalProps {
  transaction: Transaction | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function TransactionDetailModal({
  transaction,
  open,
  onOpenChange,
}: TransactionDetailModalProps) {
  if (!transaction) return null;

  const getTransactionIcon = (type: string) => {
    switch (type) {
      case "deposit":
        return <ArrowDown className="w-5 h-5 text-green-600" />;
      case "withdrawal":
        return <ArrowUp className="w-5 h-5 text-red-600" />;
      case "trade":
        return <TrendingUp className="w-5 h-5 text-blue-600" />;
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

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md" data-testid="modal-transaction-detail">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-full bg-muted">
              {getTransactionIcon(transaction.type)}
            </div>
            <div>
              <DialogTitle className="capitalize">{transaction.type}</DialogTitle>
              <DialogDescription>
                {format(new Date(transaction.transactionDate), "MMMM d, yyyy 'at' h:mm a")}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-4 pt-4">
          {/* Status */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Status</span>
            {getStatusBadge(transaction.status)}
          </div>

          {/* Amount */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Amount</span>
            <span className={`text-xl font-semibold font-mono ${getAmountColor(transaction.type)}`} data-testid="text-transaction-amount">
              {parseFloat(transaction.amount) >= 0 ? "+" : ""}
              ${Math.abs(parseFloat(transaction.amount)).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          {/* Balance After */}
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">Balance After</span>
            <span className="font-mono" data-testid="text-balance-after">
              ${parseFloat(transaction.balanceAfter).toLocaleString(undefined, {
                minimumFractionDigits: 2,
                maximumFractionDigits: 2,
              })}
            </span>
          </div>

          {/* Trade-specific details */}
          {transaction.type === "trade" && (
            <>
              {transaction.symbol && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Symbol</span>
                  <Badge variant="outline" className="font-mono" data-testid="badge-symbol">
                    {transaction.symbol}
                  </Badge>
                </div>
              )}

              {transaction.direction && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Direction</span>
                  <Badge 
                    variant={transaction.direction === "buy" ? "default" : "secondary"}
                    data-testid="badge-direction"
                  >
                    {transaction.direction.toUpperCase()}
                  </Badge>
                </div>
              )}

              {transaction.quantity && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Quantity</span>
                  <span className="font-mono" data-testid="text-quantity">
                    {parseFloat(transaction.quantity).toLocaleString()}
                  </span>
                </div>
              )}

              {transaction.pricePerShare && (
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Price Per Share</span>
                  <span className="font-mono" data-testid="text-price-per-share">
                    ${parseFloat(transaction.pricePerShare).toLocaleString(undefined, {
                      minimumFractionDigits: 2,
                      maximumFractionDigits: 2,
                    })}
                  </span>
                </div>
              )}
            </>
          )}

          {/* Funding Source */}
          {transaction.fundingSource && (
            <div className="flex items-center justify-between">
              <span className="text-sm text-muted-foreground">Funding Source</span>
              <Badge variant="outline" data-testid="badge-funding-source">
                {transaction.fundingSource === "existing_balance" ? "Existing Balance" : "New Deposit"}
              </Badge>
            </div>
          )}

          {/* Description */}
          {transaction.description && (
            <div className="pt-2 border-t">
              <span className="text-sm text-muted-foreground block mb-2">Description</span>
              <p className="text-sm" data-testid="text-description">{transaction.description}</p>
            </div>
          )}

          {/* Transaction ID */}
          <div className="pt-2 border-t">
            <span className="text-sm text-muted-foreground block mb-1">Transaction ID</span>
            <p className="text-xs font-mono text-muted-foreground" data-testid="text-transaction-id">
              {transaction.id}
            </p>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
