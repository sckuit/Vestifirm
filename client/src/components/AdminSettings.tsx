import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload } from "lucide-react";

export default function AdminSettings() {
  const [settings, setSettings] = useState({
    appName: "Vestifirm",
    tagline: "Track Your Financial Future",
    contactEmail: "support@vestifirm.com",
    contactPhone: "+1 (555) 123-4567",
    description: "Secure, professional portfolio management for invitation holders",
  });

  const handleSave = () => {
    console.log("Saving settings:", settings);
  };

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
              <p className="text-sm font-medium mb-1">Click to upload logo</p>
              <p className="text-xs text-muted-foreground">PNG, JPG or SVG (max. 2MB)</p>
              <input
                type="file"
                className="hidden"
                accept="image/*"
                data-testid="input-logo-upload"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="flex justify-end">
        <Button
          onClick={handleSave}
          data-testid="button-save-settings"
          size="lg"
        >
          Save Changes
        </Button>
      </div>
    </div>
  );
}
