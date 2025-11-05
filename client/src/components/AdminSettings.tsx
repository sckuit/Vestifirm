import { useState, useEffect, useRef } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { AppSettings } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Upload, X, ImageIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function AdminSettings() {
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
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

  const handleLogoClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Validate file type
    if (!file.type.startsWith("image/")) {
      toast({
        title: "Invalid file type",
        description: "Please upload an image file (PNG, JPG, GIF, etc.)",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
      toast({
        title: "File too large",
        description: "Please upload an image smaller than 2MB",
        variant: "destructive",
      });
      return;
    }

    // Convert to base64
    const reader = new FileReader();
    reader.onload = async (event) => {
      const base64String = event.target?.result as string;
      setSettings(prev => ({ ...prev, logoUrl: base64String }));
      
      // Generate favicons from the uploaded logo
      try {
        await apiRequest("POST", "/api/settings/generate-favicons", {
          logoBase64: base64String
        });
        
        toast({
          title: "Logo uploaded",
          description: "Logo and favicons updated. Click 'Save Changes' to apply.",
        });
      } catch (error: any) {
        console.error('Favicon generation failed:', error);
        toast({
          title: "Logo uploaded",
          description: "Logo preview updated. Favicon generation failed but you can still save.",
        });
      }
    };
    reader.onerror = () => {
      toast({
        title: "Upload failed",
        description: "Failed to read the image file",
        variant: "destructive",
      });
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveLogo = () => {
    setSettings(prev => ({ ...prev, logoUrl: null }));
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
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
            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              onChange={handleFileChange}
              className="hidden"
              data-testid="input-logo-file"
            />
            
            {settings.logoUrl ? (
              <div className="space-y-4">
                <div className="relative border-2 border-dashed rounded-md p-4 bg-muted/10">
                  <div className="flex items-center gap-4">
                    <div className="flex-shrink-0 w-24 h-24 bg-background rounded-md border flex items-center justify-center overflow-hidden">
                      <img
                        src={settings.logoUrl}
                        alt="Logo preview"
                        className="max-w-full max-h-full object-contain"
                        data-testid="img-logo-preview"
                      />
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium mb-1">Logo uploaded</p>
                      <p className="text-xs text-muted-foreground mb-3">
                        Click 'Save Changes' to apply this logo across the application
                      </p>
                      <div className="flex gap-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleLogoClick}
                          data-testid="button-change-logo"
                        >
                          <ImageIcon className="w-4 h-4 mr-2" />
                          Change Logo
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={handleRemoveLogo}
                          data-testid="button-remove-logo"
                        >
                          <X className="w-4 h-4 mr-2" />
                          Remove
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div 
                className="border-2 border-dashed rounded-md p-8 text-center hover-elevate cursor-pointer"
                onClick={handleLogoClick}
                data-testid="button-upload-logo"
              >
                <Upload className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
                <p className="text-sm font-medium mb-1">Click to upload logo</p>
                <p className="text-xs text-muted-foreground">PNG, JPG, GIF up to 2MB</p>
              </div>
            )}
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
