import MetricCard from "./MetricCard";
import TransactionTable from "./TransactionTable";
import PortfolioChart from "./PortfolioChart";
import { Wallet, TrendingUp, ArrowDownCircle, ArrowUpCircle } from "lucide-react";

export default function UserDashboard() {
  const metrics = [
    {
      label: "Portfolio Value",
      value: "$124,532.00",
      delta: { value: "+12.5%", positive: true },
      icon: Wallet,
    },
    {
      label: "Total Deposits",
      value: "$98,000.00",
      delta: { value: "+5.2%", positive: true },
      icon: ArrowDownCircle,
    },
    {
      label: "Total Withdrawals",
      value: "$15,200.00",
      delta: { value: "+2.1%", positive: true },
      icon: ArrowUpCircle,
    },
    {
      label: "Active Investments",
      value: "12",
      delta: { value: "+3", positive: true },
      icon: TrendingUp,
    },
  ];

  const chartData = [
    { date: "Oct 1", value: 110000 },
    { date: "Oct 8", value: 115000 },
    { date: "Oct 15", value: 112000 },
    { date: "Oct 22", value: 120000 },
    { date: "Oct 29", value: 124532 },
  ];

  const transactions = [
    { id: "1", date: "2025-10-28", type: "deposit" as const, amount: 5000, balance: 124532 },
    { id: "2", date: "2025-10-27", type: "trade" as const, symbol: "AAPL", amount: -2500, balance: 119532 },
    { id: "3", date: "2025-10-25", type: "withdrawal" as const, amount: -1000, balance: 122032 },
    { id: "4", date: "2025-10-24", type: "trade" as const, symbol: "GOOGL", amount: -3200, balance: 123032 },
    { id: "5", date: "2025-10-22", type: "deposit" as const, amount: 10000, balance: 126232 },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Dashboard</h1>
        <p className="text-muted-foreground">Welcome back! Here's your portfolio overview.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <PortfolioChart data={chartData} />
        </div>
        <div className="lg:col-span-1">
          <TransactionTable transactions={transactions.slice(0, 5)} title="Recent Activity" />
        </div>
      </div>
    </div>
  );
}
