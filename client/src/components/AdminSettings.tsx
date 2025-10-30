import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AppSettings } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const { toast } = useToast();
  const [settings, setSettings] = useState({
    appName: "Vestifirm",
    tagline: "Track Your Financial Future",
    contactEmail: "support@vestifirm.com",
    contactPhone: "+1 (555) 123-4567",
    description: "Secure, professional portfolio management for invitation holders",
    logoUrl: null as string | null,
  });

  // Fetch app settings
  const { data: appSettings, isLoading } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
  });

  // Update local state when data is fetched
  useEffect(() => {
    if (appSettings) {
      setSettings({
        appName: appSettings.appName,
        tagline: appSettings.tagline,
        contactEmail: appSettings.contactEmail || "",
        contactPhone: appSettings.contactPhone || "",
        description: appSettings.description || "",
        logoUrl: appSettings.logoUrl,
      });
    }
  }, [appSettings]);

  // Update settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("PATCH", "/api/settings", settings);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({
        title: "Success",
        description: "Settings updated successfully",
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

  const handleSave = () => {
    updateSettingsMutation.mutate();
  };

  if (isLoading) {
    return (
      <div className="p-6">
        <p className="text-muted-foreground">Loading settings...</p>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-semibold mb-2">App Settings</h1>
        <p className="text-muted-foreground">Configure your application settings and branding</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card>
          <CardHeader>
            <CardTitle>General Settings</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="app-name" className="text-sm font-medium">
                Application Name
              </Label>
              <Input
                id="app-name"
                data-testid="input-app-name"
                value={settings.appName}
                onChange={(e) => setSettings({ ...settings, appName: e.target.value })}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="tagline" className="text-sm font-medium">
                Tagline
              </Label>
              <Input
                id="tagline"
                data-testid="input-tagline"
                value={settings.tagline}
                onChange={(e) => setSettings({ ...settings, tagline: e.target.value })}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="description" className="text-sm font-medium">
                Description
              </Label>
              <Textarea
                id="description"
                data-testid="input-description"
                value={settings.description}
                onChange={(e) => setSettings({ ...settings, description: e.target.value })}
                className="mt-2"
                rows={3}
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Contact Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <Label htmlFor="contact-email" className="text-sm font-medium">
                Contact Email
              </Label>
              <Input
                id="contact-email"
                data-testid="input-contact-email"
                type="email"
                value={settings.contactEmail}
                onChange={(e) => setSettings({ ...settings, contactEmail: e.target.value })}
                className="mt-2"
              />
            </div>

            <div>
              <Label htmlFor="contact-phone" className="text-sm font-medium">
                Contact Phone
              </Label>
              <Input
                id="contact-phone"
                data-testid="input-contact-phone"
                type="tel"
                value={settings.contactPhone}
                onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                className="mt-2"
              />
            </div>
          </CardContent>
        </Card>

        <Card className="lg:col-span-2">
          <CardHeader>
            <CardTitle>Logo & Branding</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer">
              <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
              <p className="text-sm font-medium mb-1">Logo upload coming soon</p>
              <p className="text-xs text-muted-foreground">File upload functionality will be added in a future update</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          data-testid="button-save-settings"
          size="lg"
          disabled={updateSettingsMutation.isPending}
        >
          {updateSettingsMutation.isPending ? "Saving..." : "Save Changes"}
        </Button>
      </div>
    </div>
  );
}
