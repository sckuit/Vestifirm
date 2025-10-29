import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

interface Transaction {
  id: string;
  date: string;
  type: "deposit" | "withdrawal" | "trade";
  symbol?: string;
  amount: number;
  balance: number;
}

interface TransactionTableProps {
  transactions: Transaction[];
  title?: string;
}

export default function TransactionTable({ transactions, title = "Recent Transactions" }: TransactionTableProps) {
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
                  <td className="py-3 px-4 text-sm font-mono tabular-nums text-right font-medium">
                    ${transaction.balance.toLocaleString()}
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
