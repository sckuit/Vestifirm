import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { User, Portfolio, Transaction } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Plus, Users, DollarSign, TrendingUp, Wallet } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface UserPortfolio {
  user: User;
  currentBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTrades: number;
  transactionCount: number;
}

interface ManagerStats {
  totalUsers: number;
  totalAUM: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTransactions: number;
  userPortfolios: UserPortfolio[];
}

export default function ManagerPortfolio() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedUserId, setSelectedUserId] = useState("");
  const [transactionType, setTransactionType] = useState<"deposit" | "withdrawal" | "trade">("deposit");
  const [amount, setAmount] = useState("");
  const [symbol, setSymbol] = useState("");
  const [description, setDescription] = useState("");
  const { toast } = useToast();

  // Fetch all users for selection
  const { data: allUsers = [] } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  // Fetch manager stats
  const { data: managerStats, isLoading } = useQuery<ManagerStats>({
    queryKey: ["/api/analytics/manager"],
  });

  // Create transaction mutation
  const createTransactionMutation = useMutation({
    mutationFn: async (data: any) => {
      return await apiRequest("POST", "/api/transactions/create-for-user", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/manager"] });
      queryClient.invalidateQueries({ queryKey: ["/api/transactions"] });
      setCreateDialogOpen(false);
      setSelectedUserId("");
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

  const handleCreateTransaction = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUserId || !amount) return;

    createTransactionMutation.mutate({
      userId: selectedUserId,
      type: transactionType,
      amount: parseFloat(amount),
      symbol: transactionType === "trade" ? symbol : undefined,
      description,
    });
  };

  // Filter users - only show regular users and invitees
  const manageableUsers = allUsers.filter(u => u.role === "user" || u.role === "invitee");

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Portfolio Management</h1>
          <p className="text-muted-foreground">Loading portfolio data...</p>
        </div>
      </div>
    );
  }

  const metrics = [
    {
      label: "Total Users Managed",
      value: managerStats?.totalUsers || 0,
      icon: Users,
      color: "text-primary",
    },
    {
      label: "Total AUM",
      value: `$${(managerStats?.totalAUM || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      label: "Total Deposits",
      value: `$${(managerStats?.totalDeposits || 0).toLocaleString(undefined, { minimumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: "text-blue-600",
    },
    {
      label: "Total Transactions",
      value: managerStats?.totalTransactions || 0,
      icon: Wallet,
      color: "text-purple-600",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Portfolio Management</h1>
          <p className="text-muted-foreground">
            Manage user portfolios and create transactions on their behalf
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-transaction">
              <Plus className="w-4 h-4 mr-2" />
              Create Transaction
            </Button>
          </DialogTrigger>
          <DialogContent data-testid="dialog-create-transaction">
            <DialogHeader>
              <DialogTitle>Create Transaction for User</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreateTransaction} className="space-y-4">
              <div>
                <Label htmlFor="user-select">Select User</Label>
                <Select value={selectedUserId} onValueChange={setSelectedUserId}>
                  <SelectTrigger id="user-select" data-testid="select-user">
                    <SelectValue placeholder="Select a user" />
                  </SelectTrigger>
                  <SelectContent>
                    {manageableUsers.map((user) => (
                      <SelectItem key={user.id} value={user.id}>
                        {user.name} ({user.email})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="transaction-type">Transaction Type</Label>
                <Select value={transactionType} onValueChange={(value: any) => setTransactionType(value)}>
                  <SelectTrigger id="transaction-type" data-testid="select-type">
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
                <Label htmlFor="amount">Amount</Label>
                <Input
                  id="amount"
                  type="number"
                  step="0.01"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                  data-testid="input-amount"
                />
              </div>

              {transactionType === "trade" && (
                <div>
                  <Label htmlFor="symbol">Symbol</Label>
                  <Input
                    id="symbol"
                    value={symbol}
                    onChange={(e) => setSymbol(e.target.value)}
                    placeholder="e.g., AAPL"
                    data-testid="input-symbol"
                  />
                </div>
              )}

              <div>
                <Label htmlFor="description">Description (Optional)</Label>
                <Input
                  id="description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Transaction notes"
                  data-testid="input-description"
                />
              </div>

              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setCreateDialogOpen(false)}
                  data-testid="button-cancel"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={createTransactionMutation.isPending || !selectedUserId || !amount}
                  data-testid="button-submit"
                >
                  {createTransactionMutation.isPending ? "Creating..." : "Create Transaction"}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Aggregated Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">{metric.label}</CardTitle>
              <metric.icon className={`w-4 h-4 ${metric.color}`} />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-semibold">{metric.value}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* User Portfolios */}
      <Card>
        <CardHeader>
          <CardTitle>User Portfolios</CardTitle>
        </CardHeader>
        <CardContent>
          {!managerStats?.userPortfolios || managerStats.userPortfolios.length === 0 ? (
            <p className="text-muted-foreground">No user portfolios to display</p>
          ) : (
            <div className="rounded-md border">
              <table className="w-full">
                <thead className="border-b bg-muted/50">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-medium">User</th>
                    <th className="px-4 py-3 text-left text-sm font-medium">Email</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Balance</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Deposits</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Withdrawals</th>
                    <th className="px-4 py-3 text-right text-sm font-medium">Trades</th>
                  </tr>
                </thead>
                <tbody>
                  {managerStats.userPortfolios.map((portfolio) => (
                    <tr key={portfolio.user.id} className="border-b hover-elevate" data-testid={`row-user-${portfolio.user.id}`}>
                      <td className="px-4 py-3 font-medium">{portfolio.user.name}</td>
                      <td className="px-4 py-3 text-muted-foreground">{portfolio.user.email}</td>
                      <td className="px-4 py-3 text-right font-mono">
                        ${portfolio.currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        ${portfolio.totalDeposits.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-right font-mono">
                        ${portfolio.totalWithdrawals.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </td>
                      <td className="px-4 py-3 text-right">
                        {portfolio.totalTrades}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
