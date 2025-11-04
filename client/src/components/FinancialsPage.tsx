import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter } from "@/components/ui/dialog";
import { Download, DollarSign, TrendingUp, Users, ArrowUpCircle, Settings } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AppSettings } from "@shared/schema";
import { useLocation } from "wouter";

interface UserFinancial {
  userId: string;
  userName: string;
  userEmail: string;
  userRole: string;
  currentBalance: number;
  totalDeposits: number;
  totalWithdrawals: number;
  totalTrades: number;
  pnl: number;
  transactionCount: number;
}

interface FinancialsData {
  platformMetrics: {
    totalAUM: number;
    totalDeposits: number;
    totalWithdrawals: number;
    totalPNL: number;
    totalRevenue: number;
    totalUsers: number;
    activeUsers: number;
    totalTransactions: number;
    pendingDepositsCount: number;
    pendingDepositsTotal: number;
    pendingWithdrawalsCount: number;
    pendingWithdrawalsTotal: number;
    pendingTradesCount: number;
    pendingTransactionsTotal: number;
  };
  userFinancials: UserFinancial[];
}

export default function FinancialsPage() {
  const [sortField, setSortField] = useState<keyof UserFinancial>("currentBalance");
  const [sortDirection, setSortDirection] = useState<"asc" | "desc">("desc");
  const [settingsDialogOpen, setSettingsDialogOpen] = useState(false);
  const [revenueRate, setRevenueRate] = useState("");
  const { toast } = useToast();
  const [, navigate] = useLocation();

  const { data: financials, isLoading } = useQuery<FinancialsData>({
    queryKey: ["/api/analytics/financials"],
  });

  const { data: appSettings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
  });

  useEffect(() => {
    if (appSettings?.platformRevenueRate) {
      setRevenueRate(appSettings.platformRevenueRate);
    }
  }, [appSettings]);

  const updateSettingsMutation = useMutation({
    mutationFn: async (rate: string) => {
      return await apiRequest("PATCH", "/api/settings", {
        platformRevenueRate: parseFloat(rate),
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      queryClient.invalidateQueries({ queryKey: ["/api/analytics/financials"] });
      setSettingsDialogOpen(false);
      toast({
        title: "Success",
        description: "Platform revenue rate updated successfully",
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

  const handleSort = (field: keyof UserFinancial) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("desc");
    }
  };

  const exportToCSV = () => {
    if (!financials) return;

    const headers = [
      "User Name",
      "Email",
      "Role",
      "Current Balance",
      "Total Deposits",
      "Total Withdrawals",
      "Total Trades",
      "PNL",
      "Transaction Count"
    ];

    const rows = financials.userFinancials.map(user => [
      user.userName,
      user.userEmail,
      user.userRole,
      user.currentBalance.toFixed(2),
      user.totalDeposits.toFixed(2),
      user.totalWithdrawals.toFixed(2),
      user.totalTrades,
      user.pnl.toFixed(2),
      user.transactionCount
    ]);

    const csvContent = [
      headers.join(","),
      ...rows.map(row => row.join(","))
    ].join("\n");

    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `vestifirm-financials-${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Platform Financials</h1>
          <p className="text-muted-foreground">Loading financial data...</p>
        </div>
      </div>
    );
  }

  if (!financials) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Platform Financials</h1>
          <p className="text-muted-foreground">No financial data available.</p>
        </div>
      </div>
    );
  }

  const sortedUsers = [...financials.userFinancials].sort((a, b) => {
    const aVal = a[sortField];
    const bVal = b[sortField];
    
    if (typeof aVal === "number" && typeof bVal === "number") {
      return sortDirection === "asc" ? aVal - bVal : bVal - aVal;
    }
    
    return sortDirection === "asc" 
      ? String(aVal).localeCompare(String(bVal))
      : String(bVal).localeCompare(String(aVal));
  });

  const metrics = [
    {
      label: "Total AUM",
      value: `$${financials.platformMetrics.totalAUM.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: DollarSign,
      color: "text-green-600",
    },
    {
      label: "Platform Revenue",
      value: `$${financials.platformMetrics.totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: TrendingUp,
      color: "text-blue-600",
    },
    {
      label: "Total PNL",
      value: `$${financials.platformMetrics.totalPNL.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
      icon: ArrowUpCircle,
      color: financials.platformMetrics.totalPNL >= 0 ? "text-green-600" : "text-red-600",
    },
    {
      label: "Active Users",
      value: `${financials.platformMetrics.activeUsers} / ${financials.platformMetrics.totalUsers}`,
      icon: Users,
      color: "text-primary",
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Platform Financials</h1>
          <p className="text-muted-foreground">
            Comprehensive financial analytics and user metrics
          </p>
        </div>
        <div className="flex gap-2">
          <Dialog open={settingsDialogOpen} onOpenChange={setSettingsDialogOpen}>
            <DialogTrigger asChild>
              <Button 
                variant="outline"
                className="gap-2"
                data-testid="button-revenue-settings"
                onClick={() => setRevenueRate(appSettings?.platformRevenueRate || "2.5")}
              >
                <Settings className="w-4 h-4" />
                Revenue Settings
              </Button>
            </DialogTrigger>
            <DialogContent data-testid="dialog-revenue-settings">
              <DialogHeader>
                <DialogTitle>Platform Revenue Settings</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="revenue-rate">Platform Revenue Rate (%)</Label>
                  <Input
                    id="revenue-rate"
                    type="number"
                    step="0.01"
                    min="0"
                    max="100"
                    value={revenueRate}
                    onChange={(e) => setRevenueRate(e.target.value)}
                    data-testid="input-revenue-rate"
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    Percentage of transaction value collected as platform revenue
                  </p>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setSettingsDialogOpen(false)}
                  data-testid="button-cancel-settings"
                >
                  Cancel
                </Button>
                <Button
                  onClick={() => updateSettingsMutation.mutate(revenueRate)}
                  disabled={updateSettingsMutation.isPending || !revenueRate}
                  data-testid="button-save-settings"
                >
                  {updateSettingsMutation.isPending ? "Saving..." : "Save Changes"}
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
          <Button 
            onClick={exportToCSV}
            variant="outline"
            className="gap-2"
            data-testid="button-export-csv"
          >
            <Download className="w-4 h-4" />
            Export CSV
          </Button>
        </div>
      </div>

      {/* Platform Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <Card key={metric.label}>
            <CardContent className="p-6">
              <div className="flex items-center gap-4">
                <div className={`p-3 rounded-lg bg-muted ${metric.color}`}>
                  <metric.icon className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">{metric.label}</p>
                  <p className="text-2xl font-semibold font-mono">{metric.value}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Revenue Breakdown */}
      <Card>
        <CardHeader>
          <CardTitle>Revenue Breakdown</CardTitle>
          <CardDescription>Platform fees calculated at {appSettings?.platformRevenueRate || '1'}% on all transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Total Deposits - Show approved and pending */}
            <Card data-testid="card-platform-deposits">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Deposits</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-xl font-semibold font-mono text-green-600" data-testid="text-platform-deposits-approved">
                      ${financials.platformMetrics.totalDeposits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      approved
                    </p>
                  </div>
                  {financials.platformMetrics.pendingDepositsCount > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-sm font-medium font-mono text-muted-foreground" data-testid="text-platform-deposits-pending">
                        ${financials.platformMetrics.pendingDepositsTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {financials.platformMetrics.pendingDepositsCount} pending
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Total Withdrawals - Show approved and pending */}
            <Card data-testid="card-platform-withdrawals">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Withdrawals</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-xl font-semibold font-mono text-red-600" data-testid="text-platform-withdrawals-approved">
                      ${financials.platformMetrics.totalWithdrawals.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      approved
                    </p>
                  </div>
                  {financials.platformMetrics.pendingWithdrawalsCount > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-sm font-medium font-mono text-muted-foreground" data-testid="text-platform-withdrawals-pending">
                        ${financials.platformMetrics.pendingWithdrawalsTotal.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {financials.platformMetrics.pendingWithdrawalsCount} pending
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Total Transactions - Show approved and pending */}
            <Card data-testid="card-platform-transactions">
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium">Total Transactions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  <div>
                    <p className="text-xl font-semibold font-mono" data-testid="text-platform-transactions-approved">
                      {financials.platformMetrics.totalTransactions.toLocaleString()}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      approved
                    </p>
                  </div>
                  {financials.platformMetrics.pendingTransactionsTotal > 0 && (
                    <div className="pt-2 border-t">
                      <p className="text-sm font-medium font-mono text-muted-foreground" data-testid="text-platform-transactions-pending">
                        {financials.platformMetrics.pendingTransactionsTotal}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        pending
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </CardContent>
      </Card>

      {/* User Financial Table */}
      <Card>
        <CardHeader>
          <CardTitle>User Financial Summary</CardTitle>
          <CardDescription>
            Detailed financial data for all users (click column headers to sort)
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b">
                  <th 
                    className="text-left p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("userName")}
                  >
                    User {sortField === "userName" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th 
                    className="text-left p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("userRole")}
                  >
                    Role {sortField === "userRole" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th 
                    className="text-right p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("currentBalance")}
                  >
                    Balance {sortField === "currentBalance" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th 
                    className="text-right p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("totalDeposits")}
                  >
                    Deposits {sortField === "totalDeposits" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th 
                    className="text-right p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("totalWithdrawals")}
                  >
                    Withdrawals {sortField === "totalWithdrawals" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th 
                    className="text-right p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("totalTrades")}
                  >
                    Trades {sortField === "totalTrades" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                  <th 
                    className="text-right p-3 cursor-pointer hover-elevate"
                    onClick={() => handleSort("pnl")}
                  >
                    PNL {sortField === "pnl" && (sortDirection === "asc" ? "↑" : "↓")}
                  </th>
                </tr>
              </thead>
              <tbody>
                {sortedUsers.map((user) => (
                  <tr 
                    key={user.userId} 
                    className="border-b hover-elevate cursor-pointer"
                    onClick={(e) => {
                      // Prevent navigation if clicking on interactive elements
                      const target = e.target as HTMLElement;
                      if (!target.closest('button')) {
                        window.location.hash = `user-portfolio-${user.userId}`;
                      }
                    }}
                    data-testid={`user-financial-${user.userId}`}
                  >
                    <td className="p-3">
                      <div>
                        <p className="font-medium">{user.userName}</p>
                        <p className="text-sm text-muted-foreground">{user.userEmail}</p>
                      </div>
                    </td>
                    <td className="p-3">
                      <Badge variant="outline" className="capitalize">
                        {user.userRole}
                      </Badge>
                    </td>
                    <td className="p-3 text-right font-mono">
                      ${user.currentBalance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-right font-mono text-green-600">
                      ${user.totalDeposits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-right font-mono text-red-600">
                      ${user.totalWithdrawals.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                    <td className="p-3 text-right font-mono">
                      {user.totalTrades}
                    </td>
                    <td className={`p-3 text-right font-mono ${user.pnl >= 0 ? "text-green-600" : "text-red-600"}`}>
                      {user.pnl >= 0 ? "+" : ""}${user.pnl.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
