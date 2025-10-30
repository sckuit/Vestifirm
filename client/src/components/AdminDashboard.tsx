import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { User, InvitationCode } from "@shared/schema";
import MetricCard from "./MetricCard";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Users, DollarSign, Share2, TrendingUp, Check, X, Plus } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

export default function AdminDashboard() {
  const [selectedTab, setSelectedTab] = useState("overview");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [newCode, setNewCode] = useState("");
  const [newRole, setNewRole] = useState<"admin" | "manager" | "user" | "invitee">("user");
  const [maxUses, setMaxUses] = useState("10");
  const { toast } = useToast();

  // Fetch all users
  const { data: users = [], isLoading: usersLoading } = useQuery<User[]>({
    queryKey: ["/api/users"],
  });

  // Fetch invitation codes
  const { data: invitationCodes = [], isLoading: codesLoading } = useQuery<InvitationCode[]>({
    queryKey: ["/api/invitation-codes"],
  });

  // Fetch platform analytics
  const { data: analytics, isLoading: analyticsLoading } = useQuery<{
    totalUsers: number;
    activeUsers: number;
    pendingUsers: number;
    totalTransactions: number;
    totalVolume: number;
    platformAUM: number;
  }>({
    queryKey: ["/api/analytics/platform"],
  });

  // Get pending users
  const pendingUsers = users.filter(user => user.status === "pending");

  // Approve user mutation
  const approveMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("PATCH", `/api/users/${userId}/status`, { status: "active" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Success",
        description: "User approved successfully",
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

  // Reject user mutation
  const rejectMutation = useMutation({
    mutationFn: async (userId: string) => {
      return await apiRequest("PATCH", `/api/users/${userId}/status`, { status: "rejected" });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/users"] });
      toast({
        title: "Success",
        description: "User rejected",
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

  // Create invitation code mutation
  const createCodeMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/invitation-codes", {
        code: newCode,
        role: newRole,
        maxUses: parseInt(maxUses),
        status: "active",
        createdBy: null,
        expiresAt: null,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/invitation-codes"] });
      setDialogOpen(false);
      setNewCode("");
      setNewRole("user");
      setMaxUses("10");
      toast({
        title: "Success",
        description: "Invitation code created successfully",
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

  const metrics = [
    { 
      label: "Total Users", 
      value: analytics?.totalUsers?.toString() || "0", 
      delta: { value: `${analytics?.activeUsers || 0} active`, positive: true }, 
      icon: Users 
    },
    { 
      label: "Platform AUM", 
      value: `$${(analytics?.platformAUM || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 
      delta: { value: "+8.2%", positive: true }, 
      icon: DollarSign 
    },
    { 
      label: "Pending Approvals", 
      value: analytics?.pendingUsers?.toString() || "0", 
      delta: { value: "Awaiting review", positive: true }, 
      icon: Share2 
    },
    { 
      label: "Total Transactions", 
      value: analytics?.totalTransactions?.toString() || "0", 
      delta: { value: `$${(analytics?.totalVolume || 0).toLocaleString(undefined, { maximumFractionDigits: 0 })} volume`, positive: true }, 
      icon: TrendingUp 
    },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Admin Dashboard</h1>
        <p className="text-muted-foreground">Platform overview and management</p>
      </div>

      {analyticsLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i}>
              <CardContent className="p-6">
                <p className="text-muted-foreground text-sm">Loading metrics...</p>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {metrics.map((metric) => (
            <MetricCard key={metric.label} {...metric} />
          ))}
        </div>
      )}

      <Tabs value={selectedTab} onValueChange={setSelectedTab} className="w-full">
        <TabsList>
          <TabsTrigger value="overview" data-testid="tab-overview">Overview</TabsTrigger>
          <TabsTrigger value="pending" data-testid="tab-pending">
            Pending Approvals
            <Badge variant="secondary" className="ml-2">
              {pendingUsers.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="users" data-testid="tab-users">All Users</TabsTrigger>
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
              {usersLoading ? (
                <p className="text-muted-foreground">Loading users...</p>
              ) : pendingUsers.length === 0 ? (
                <p className="text-muted-foreground">No pending approvals</p>
              ) : (
                <div className="space-y-4">
                  {pendingUsers.map((user) => (
                    <div
                      key={user.id}
                      data-testid={`pending-user-${user.id}`}
                      className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                    >
                      <div>
                        <p className="font-medium" data-testid={`text-user-name-${user.id}`}>{user.name}</p>
                        <p className="text-sm text-muted-foreground" data-testid={`text-user-email-${user.id}`}>{user.email}</p>
                        <p className="text-xs text-muted-foreground mt-1">
                          Applied: {format(new Date(user.createdAt), "MMM d, yyyy")}
                        </p>
                        <Badge variant="outline" className="mt-1 capitalize">{user.role}</Badge>
                      </div>
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="default"
                          data-testid={`button-approve-${user.id}`}
                          onClick={() => approveMutation.mutate(user.id)}
                          disabled={approveMutation.isPending}
                        >
                          <Check className="w-4 h-4 mr-1" />
                          Approve
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          data-testid={`button-reject-${user.id}`}
                          onClick={() => rejectMutation.mutate(user.id)}
                          disabled={rejectMutation.isPending}
                        >
                          <X className="w-4 h-4 mr-1" />
                          Reject
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="users" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>All Users ({users.length})</CardTitle>
            </CardHeader>
            <CardContent>
              {usersLoading ? (
                <p className="text-muted-foreground">Loading users...</p>
              ) : (
                <div className="space-y-3">
                  {users.map((user) => (
                    <div
                      key={user.id}
                      data-testid={`user-${user.id}`}
                      className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                    >
                      <div>
                        <p className="font-medium">{user.name}</p>
                        <p className="text-sm text-muted-foreground">{user.email}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <Badge variant="outline" className="capitalize">{user.role}</Badge>
                        <Badge 
                          variant={
                            user.status === "active" ? "default" : 
                            user.status === "pending" ? "secondary" : 
                            "destructive"
                          }
                        >
                          {user.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="codes" className="space-y-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0">
              <CardTitle>Invitation Codes</CardTitle>
              <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                <DialogTrigger asChild>
                  <Button data-testid="button-generate-code">
                    <Plus className="w-4 h-4 mr-2" />
                    Generate New Code
                  </Button>
                </DialogTrigger>
                <DialogContent>
                  <DialogHeader>
                    <DialogTitle>Create Invitation Code</DialogTitle>
                  </DialogHeader>
                  <div className="space-y-4 pt-4">
                    <div>
                      <Label htmlFor="code">Code</Label>
                      <Input
                        id="code"
                        data-testid="input-code"
                        placeholder="e.g., PREMIUM2025"
                        value={newCode}
                        onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                      />
                    </div>
                    <div>
                      <Label htmlFor="role">Role</Label>
                      <Select value={newRole} onValueChange={(value) => setNewRole(value as any)}>
                        <SelectTrigger data-testid="select-role">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="user">User</SelectItem>
                          <SelectItem value="manager">Manager</SelectItem>
                          <SelectItem value="admin">Admin</SelectItem>
                          <SelectItem value="invitee">Invitee</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="maxUses">Max Uses</Label>
                      <Input
                        id="maxUses"
                        data-testid="input-max-uses"
                        type="number"
                        value={maxUses}
                        onChange={(e) => setMaxUses(e.target.value)}
                      />
                    </div>
                    <Button
                      className="w-full"
                      data-testid="button-create-code"
                      onClick={() => createCodeMutation.mutate()}
                      disabled={!newCode || createCodeMutation.isPending}
                    >
                      Create Code
                    </Button>
                  </div>
                </DialogContent>
              </Dialog>
            </CardHeader>
            <CardContent>
              {codesLoading ? (
                <p className="text-muted-foreground">Loading invitation codes...</p>
              ) : (
                <div className="space-y-3">
                  {invitationCodes.map((code) => (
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
                        <p className="text-sm text-muted-foreground">
                          {code.currentUses}/{code.maxUses}
                        </p>
                        <Badge variant={code.status === "active" ? "default" : "secondary"}>
                          {code.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
