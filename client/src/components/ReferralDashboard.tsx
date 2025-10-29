import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Share2, Copy, CheckCircle2 } from "lucide-react";

export default function ReferralDashboard() {
  const [copiedCode, setCopiedCode] = useState(false);
  const userReferralCode = "USER2025XYZ";

  const handleCopyCode = () => {
    navigator.clipboard.writeText(userReferralCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const referralStats = [
    { label: "Total Referrals", value: "24" },
    { label: "Converted", value: "18" },
    { label: "Pending", value: "6" },
    { label: "Total Points", value: "1,800" },
  ];

  const referrals = [
    { id: "1", code: "USER2025XYZ", date: "2025-10-15", status: "converted", points: 100 },
    { id: "2", code: "USER2025XYZ", date: "2025-10-20", status: "pending", points: 0 },
    { id: "3", code: "USER2025XYZ", date: "2025-10-22", status: "converted", points: 100 },
    { id: "4", code: "USER2025XYZ", date: "2025-10-25", status: "pending", points: 0 },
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
          <div className="space-y-3">
            {referrals.map((referral) => (
              <div
                key={referral.id}
                data-testid={`referral-${referral.id}`}
                className="flex items-center justify-between p-4 rounded-md border hover-elevate"
              >
                <div>
                  <p className="font-mono text-sm">{referral.code}</p>
                  <p className="text-sm text-muted-foreground">Created: {referral.date}</p>
                </div>
                <div className="flex items-center gap-4">
                  <div className="text-right">
                    <p className="text-sm font-semibold font-mono">
                      {referral.points > 0 ? `+${referral.points}` : "—"}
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
        </CardContent>
      </Card>
    </div>
  );
}
