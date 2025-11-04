import { useQuery } from "@tanstack/react-query";
import type { AppSettings } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Transaction {
  id: string;
  date: string;
  type: "deposit" | "withdrawal" | "trade";
  symbol?: string;
  amount: number;
  balanceAfter: string;
}

interface TransactionTableProps {
  transactions: Transaction[];
  title?: string;
}

export default function TransactionTable({ transactions, title = "Recent Transactions" }: TransactionTableProps) {
  // Fetch app settings to get platform revenue rate
  const { data: appSettings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
  });

  // Calculate platform fee based on transaction type and amount
  const calculatePlatformFee = (type: string, amount: number): number => {
    const platformRate = appSettings?.platformRevenueRate ? parseFloat(appSettings.platformRevenueRate) : 2.5;
    
    // Only calculate fees for deposits and withdrawals
    if (type === "deposit" || type === "withdrawal") {
      const transactionAmount = Math.abs(amount);
      return (transactionAmount * platformRate) / 100;
    }
    return 0;
  };
  const getTypeBadgeVariant = (type: Transaction["type"]) => {
    switch (type) {
      case "deposit":
        return "default";
      case "withdrawal":
        return "secondary";
      case "trade":
        return "outline";
      default:
        return "outline";
    }
  };

  return (
    <Card data-testid="card-transactions">
      <CardHeader>
        <CardTitle className="text-xl">{title}</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b">
                <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Date
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Type
                </th>
                <th className="text-left py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Symbol
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Amount
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Fee
                </th>
                <th className="text-right py-3 px-4 text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Balance
                </th>
              </tr>
            </thead>
            <tbody>
              {transactions.map((transaction, index) => (
                <tr
                  key={transaction.id}
                  data-testid={`row-transaction-${transaction.id}`}
                  className={`border-b last:border-0 hover-elevate ${index % 2 === 0 ? 'bg-muted/20' : ''}`}
                >
                  <td className="py-3 px-4 text-sm">{transaction.date}</td>
                  <td className="py-3 px-4">
                    <Badge variant={getTypeBadgeVariant(transaction.type)} className="capitalize">
                      {transaction.type}
                    </Badge>
                  </td>
                  <td className="py-3 px-4 text-sm font-medium">
                    {transaction.symbol || "—"}
                  </td>
                  <td className="py-3 px-4 text-sm font-mono tabular-nums text-right">
                    {transaction.amount >= 0 ? "+" : ""}${Math.abs(transaction.amount).toLocaleString()}
                  </td>
                  <td className="py-3 px-4 text-sm font-mono tabular-nums text-right text-muted-foreground">
                    {(() => {
                      const fee = calculatePlatformFee(transaction.type, transaction.amount);
                      return fee > 0 ? `$${fee.toFixed(2)}` : "—";
                    })()}
                  </td>
                  <td className="py-3 px-4 text-sm font-mono tabular-nums text-right font-medium">
                    ${parseFloat(transaction.balanceAfter).toLocaleString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </CardContent>
    </Card>
  );
}
