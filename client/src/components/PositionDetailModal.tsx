import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { Transaction } from "@shared/schema";
import { format } from "date-fns";
import { TrendingUp, BarChart3 } from "lucide-react";

interface PositionDetailModalProps {
  symbol: string | null;
  trades: Transaction[];
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export default function PositionDetailModal({
  symbol,
  trades,
  open,
  onOpenChange,
}: PositionDetailModalProps) {
  if (!symbol) {
    return null;
  }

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

  const totalAmount = trades.reduce((sum, trade) => sum + Math.abs(parseFloat(trade.amount)), 0);
  const avgAmount = trades.length > 0 ? totalAmount / trades.length : 0;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto" data-testid="dialog-position-detail">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="flex items-center justify-center w-12 h-12 rounded-md bg-primary/10">
              <BarChart3 className="w-6 h-6 text-primary" />
            </div>
            <div>
              <DialogTitle className="text-2xl font-mono" data-testid="text-position-symbol">
                {symbol}
              </DialogTitle>
              <DialogDescription>
                {trades.length} {trades.length === 1 ? 'trade' : 'trades'}
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        {/* Summary Stats */}
        <div className="grid grid-cols-2 gap-4 py-4 border-y">
          <div>
            <p className="text-sm text-muted-foreground mb-1">Total Volume</p>
            <p className="text-xl font-semibold font-mono" data-testid="text-total-volume">
              ${totalAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
          <div>
            <p className="text-sm text-muted-foreground mb-1">Average Trade</p>
            <p className="text-xl font-semibold font-mono" data-testid="text-avg-trade">
              ${avgAmount.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </p>
          </div>
        </div>

        {/* Trade List */}
        <div className="space-y-3">
          <h3 className="text-sm font-medium text-muted-foreground">All Trades</h3>
          {trades.map((trade) => {
            const totalValue = trade.quantity && trade.pricePerShare 
              ? parseFloat(trade.quantity) * parseFloat(trade.pricePerShare)
              : parseFloat(trade.amount);
            
            return (
              <div
                key={trade.id}
                data-testid={`position-trade-${trade.id}`}
                className="flex items-center justify-between p-4 rounded-md border"
              >
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2 flex-wrap">
                    {trade.direction && (
                      <Badge 
                        variant={trade.direction === "buy" ? "default" : "secondary"}
                        className="capitalize"
                        data-testid={`badge-direction-${trade.id}`}
                      >
                        {trade.direction}
                      </Badge>
                    )}
                    {getStatusBadge(trade.status)}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm flex-wrap">
                    {trade.quantity && (
                      <span className="text-muted-foreground">
                        Qty: <span className="font-semibold font-mono">{parseFloat(trade.quantity).toLocaleString()}</span>
                      </span>
                    )}
                    {trade.pricePerShare && (
                      <span className="text-muted-foreground">
                        @ <span className="font-semibold font-mono">${parseFloat(trade.pricePerShare).toLocaleString(undefined, { minimumFractionDigits: 2 })}</span>
                      </span>
                    )}
                    <span className="text-muted-foreground">
                      {format(new Date(trade.transactionDate), "MMM d, yyyy")}
                    </span>
                  </div>
                  
                  {trade.description && (
                    <p className="text-xs text-muted-foreground mt-1">{trade.description}</p>
                  )}
                </div>
                
                <div className="text-right ml-4">
                  <p className="font-semibold font-mono text-lg" data-testid={`text-trade-value-${trade.id}`}>
                    ${Math.abs(totalValue).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                  </p>
                  <p className="text-xs text-muted-foreground">Total Value</p>
                </div>
              </div>
            );
          })}
        </div>
      </DialogContent>
    </Dialog>
  );
}
