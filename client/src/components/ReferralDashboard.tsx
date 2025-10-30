import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { User, Referral } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Share2, Copy, CheckCircle2 } from "lucide-react";
import { format } from "date-fns";

export default function ReferralDashboard() {
  const [copiedCode, setCopiedCode] = useState(false);

  // Fetch current user to get referral code
  const { data: user } = useQuery<User>({
    queryKey: ["/api/auth/me"],
  });

  // Fetch user's referrals
  const { data: referrals = [], isLoading } = useQuery<Referral[]>({
    queryKey: ["/api/referrals"],
  });

  const userReferralCode = user?.referralCode || "N/A";

  const handleCopyCode = () => {
    if (userReferralCode === "N/A") return;
    navigator.clipboard.writeText(userReferralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  // Calculate referral stats
  const totalReferrals = referrals.length;
  const convertedReferrals = referrals.filter(r => r.status === "converted").length;
  const pendingReferrals = referrals.filter(r => r.status === "pending").length;
  const totalPoints = user?.referralPoints || 0;

  const referralStats = [
    { label: "Total Referrals", value: totalReferrals.toString() },
    { label: "Converted", value: convertedReferrals.toString() },
    { label: "Pending", value: pendingReferrals.toString() },
    { label: "Total Points", value: totalPoints.toLocaleString() },
  ];

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">Referral Program</h1>
        <p className="text-muted-foreground">Share your code and earn points for each successful referral</p>
      </div>

      <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Share2 className="w-5 h-5" />
            Your Referral Code
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input
              value={userReferralCode}
              readOnly
              className="font-mono text-lg font-semibold"
              data-testid="input-referral-code"
            />
            <Button
              onClick={handleCopyCode}
              data-testid="button-copy-code"
              variant="outline"
              className="flex items-center gap-2"
              disabled={userReferralCode === "N/A"}
            >
              {copiedCode ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy
                </>
              )}
            </Button>
          </div>
          <p className="text-sm text-muted-foreground">
            Share this code with friends. You earn 100 points for each successful conversion!
          </p>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {referralStats.map((stat) => (
          <Card key={stat.label}>
            <CardContent className="p-6">
              <p className="text-xs font-semibold uppercase tracking-wide text-muted-foreground mb-2">
                {stat.label}
              </p>
              <p className="text-3xl font-semibold font-mono tabular-nums">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Referral History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <p className="text-muted-foreground">Loading referrals...</p>
          ) : referrals.length === 0 ? (
            <p className="text-muted-foreground">No referrals yet. Share your code to get started!</p>
          ) : (
            <div className="space-y-3">
              {referrals.map((referral) => (
                <div
                  key={referral.id}
                  data-testid={`referral-${referral.id}`}
                  className="flex items-center justify-between p-4 rounded-md border hover-elevate"
                >
                  <div>
                    <p className="font-medium">{referral.refereeEmail}</p>
                    <p className="text-sm text-muted-foreground">
                      Code used: <span className="font-mono">{referral.codeUsed}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Created: {format(new Date(referral.createdAt), "MMM d, yyyy")}
                    </p>
                  </div>
                  <div className="flex items-center gap-4">
                    <div className="text-right">
                      <p className="text-sm font-semibold font-mono">
                        {referral.pointsAwarded > 0 ? `+${referral.pointsAwarded}` : "—"}
                      </p>
                      <p className="text-xs text-muted-foreground">points</p>
                    </div>
                    <Badge variant={referral.status === "converted" ? "default" : "secondary"}>
                      {referral.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
