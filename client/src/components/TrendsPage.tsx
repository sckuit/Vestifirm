import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts";
import { TrendingUp, Activity } from "lucide-react";

interface TrendsData {
  volumeData: Array<{
    date: string;
    deposits: number;
    withdrawals: number;
    trades: number;
  }>;
  balanceData: Array<{
    date: string;
    balance: number;
    timestamp: string;
  }>;
}

export default function TrendsPage() {
  const { data: trends, isLoading } = useQuery<TrendsData>({
    queryKey: ["/api/analytics/trends"],
  });

  if (isLoading) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Portfolio Trends</h1>
          <p className="text-muted-foreground">Loading trend data...</p>
        </div>
      </div>
    );
  }

  if (!trends || trends.volumeData.length === 0) {
    return (
      <div className="p-6 space-y-6">
        <div>
          <h1 className="text-3xl font-semibold mb-2">Portfolio Trends</h1>
          <p className="text-muted-foreground">No transaction data available yet. Start by creating your first transaction.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Portfolio Trends</h1>
        <p className="text-muted-foreground">
          Visualize your transaction volume and balance progression over time
        </p>
      </div>

      {/* Transaction Volume Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="w-5 h-5 text-primary" />
            <CardTitle>Transaction Volume</CardTitle>
          </div>
          <CardDescription>
            Daily breakdown of deposits, withdrawals, and trades
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <BarChart data={trends.volumeData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                className="text-xs"
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return `${date.getMonth() + 1}/${date.getDate()}`;
                }}
              />
              <YAxis className="text-xs" />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                labelFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString();
                }}
              />
              <Legend />
              <Bar dataKey="deposits" fill="hsl(142, 76%, 36%)" name="Deposits" />
              <Bar dataKey="withdrawals" fill="hsl(0, 84%, 60%)" name="Withdrawals" />
              <Bar dataKey="trades" fill="hsl(217, 91%, 60%)" name="Trades" />
            </BarChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>

      {/* Balance Progression Chart */}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-primary" />
            <CardTitle>Balance Progression</CardTitle>
          </div>
          <CardDescription>
            Track your portfolio balance over time
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ResponsiveContainer width="100%" height={350}>
            <LineChart data={trends.balanceData}>
              <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
              <XAxis 
                dataKey="date" 
                className="text-xs"
                tickFormatter={(value) => {
                  const date = new Date(value);
                  return `${date.getMonth() + 1}/${date.getDate()}`;
                }}
              />
              <YAxis 
                className="text-xs"
                tickFormatter={(value) => `$${value.toLocaleString()}`}
              />
              <Tooltip 
                contentStyle={{ 
                  backgroundColor: 'hsl(var(--card))',
                  border: '1px solid hsl(var(--border))',
                  borderRadius: '8px'
                }}
                labelFormatter={(value) => {
                  const date = new Date(value);
                  return date.toLocaleDateString();
                }}
                formatter={(value: number) => [`$${value.toLocaleString(undefined, {
                  minimumFractionDigits: 2,
                  maximumFractionDigits: 2
                })}`, "Balance"]}
              />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="balance" 
                stroke="hsl(var(--primary))" 
                strokeWidth={2}
                name="Portfolio Balance"
                dot={{ fill: 'hsl(var(--primary))', r: 4 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </CardContent>
      </Card>
    </div>
  );
}
