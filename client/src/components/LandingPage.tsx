import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AppSettings } from "@shared/schema";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { TrendingUp } from "lucide-react";

interface LandingPageProps {
  onCodeSubmit: (code: string) => void;
}

export default function LandingPage({ onCodeSubmit }: LandingPageProps) {
  const [code, setCode] = useState("");

  const { data: appSettings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code.trim()) {
      onCodeSubmit(code.trim());
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="w-full max-w-md flex flex-col items-center">
        <div className="flex items-center gap-3 mb-6">
          {appSettings?.logoUrl ? (
            <div className="w-12 h-12 rounded-md flex items-center justify-center overflow-hidden bg-background border">
              <img
                src={appSettings.logoUrl}
                alt="Logo"
                className="max-w-full max-h-full object-contain"
              />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-md bg-primary flex items-center justify-center">
              <TrendingUp className="w-7 h-7 text-primary-foreground" />
            </div>
          )}
          <h1 className="text-3xl font-semibold text-foreground">
            {appSettings?.appName || "Vestifirm"}
          </h1>
        </div>
        
        <p className="text-4xl font-semibold text-foreground text-center mb-2">
          {appSettings?.tagline || "Track Your Financial Future"}
        </p>
        
        <p className="text-muted-foreground text-center mb-12">
          {appSettings?.description || "Secure, professional portfolio management for invitation holders"}
        </p>

        <form onSubmit={handleSubmit} className="w-full max-w-sm">
          <div className="space-y-4">
            <div>
              <Label htmlFor="invitation-code" className="text-sm font-medium uppercase tracking-wide">
                Invitation Code
              </Label>
              <Input
                id="invitation-code"
                data-testid="input-invitation-code"
                type="text"
                placeholder="Enter your code"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="mt-2 text-lg h-12"
              />
            </div>
            <Button
              type="submit"
              data-testid="button-submit-code"
              className="w-full h-12"
              disabled={!code.trim()}
            >
              Continue
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
