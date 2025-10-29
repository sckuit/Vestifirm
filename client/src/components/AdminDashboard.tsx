import { useState } from "react";
import MetricCard from "./MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Users, DollarSign, Share2, TrendingUp, Check, X } from "lucide-react";

export default function AdminDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview");

  const metrics = [
    { label: "Total Users", value: "248", delta: { value: "+18", positive: true }, icon: Users },
    { label: "Platform AUM", value: "$12.5M", delta: { value: "+8.2%", positive: true }, icon: DollarSign },
    { label: "Active Referrals", value: "156", delta: { value: "+24", positive: true }, icon: Share2 },
    { label: "Total Transactions", value: "3,842", delta: { value: "+142", positive: true }, icon: TrendingUp },
  ];

  const pendingUsers = [
    { id: "1", name: "Alice Johnson", email: "alice@example.com", role: "invitee", date: "2025-10-28" },
    { id: "2", name: "Bob Smith", email: "bob@example.com", role: "invitee", date: "2025-10-27" },
    { id: "3", name: "Carol Davis", email: "carol@example.com", role: "invitee", date: "2025-10-26" },
  ];

  const recentCodes = [
    { id: "1", code: "INVEST2025", role: "user", status: "active", used: "12/50" },
    { id: "2", code: "MANAGER01", role: "manager", status: "active", used: "2/10" },
    { id: "3", code: "NEWUSER123", role: "user", status: "expired", used: "25/25" },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and management</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {metrics.map((metric) => (
          <MetricCard key={metric.label} {...metric} />
        ))}
      </div>

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending Approvals
            <Badge variant="secondary" className="ml-2">
              {pendingUsers.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="codes" data-testid="tab-codes">Invitation Codes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Platform Analytics</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">Detailed analytics charts would appear here.</p>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="pending" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Pending User Approvals</CardTitle>
              <Badge variant="secondary">{pendingUsers.length} pending</Badge>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {pendingUsers.map((user) => (
                  <div
                    key={user.id}
                    data-testid={`pending-user-${user.id}`}
                    className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                  >
                    <div>
                      <p className="font-medium">{user.name}</p>
                      <p className="text-sm text-muted-foreground">{user.email}</p>
                      <p className="text-xs text-muted-foreground mt-1">Applied: {user.date}</p>
                    </div>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="default"
                        data-testid={`button-approve-${user.id}`}
                        onClick={() => console.log("Approve", user.id)}
                      >
                        <Check className="w-4 h-4 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="destructive"
                        data-testid={`button-reject-${user.id}`}
                        onClick={() => console.log("Reject", user.id)}
                      >
                        <X className="w-4 h-4 mr-1" />
                        Reject
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="codes" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Invitation Codes</CardTitle>
              <Button data-testid="button-generate-code" onClick={() => console.log("Generate code")}>
                Generate New Code
              </Button>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {recentCodes.map((code) => (
                  <div
                    key={code.id}
                    data-testid={`invitation-code-${code.id}`}
                    className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                  >
                    <div>
                      <p className="font-mono font-semibold">{code.code}</p>
                      <p className="text-sm text-muted-foreground capitalize">Role: {code.role}</p>
                    </div>
                    <div className="flex items-center gap-4">
                      <p className="text-sm text-muted-foreground">{code.used}</p>
                      <Badge variant={code.status === "active" ? "default" : "secondary"}>
                        {code.status}
                      </Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
