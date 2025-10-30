import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AppSettings } from "@shared/schema";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  LayoutDashboard,
  Wallet,
  ArrowLeftRight,
  Users,
  Settings,
  Share2,
  TrendingUp,
  LogOut,
  BarChart3,
  DollarSign,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface DashboardLayoutProps {
  children: React.ReactNode;
  userRole: "admin" | "manager" | "user" | "invitee";
  userName: string;
  currentPage: string;
  onNavigate: (page: string) => void;
  onLogout: () => void;
}

export default function DashboardLayout({
  children,
  userRole,
  userName,
  currentPage,
  onNavigate,
  onLogout,
}: DashboardLayoutProps) {
  // Fetch app settings for logo
  const { data: appSettings } = useQuery<AppSettings>({
    queryKey: ["/api/settings"],
  });

  const getMenuItems = () => {
    const baseItems = [
      { title: "Dashboard", icon: LayoutDashboard, url: "dashboard" },
    ];

    if (userRole === "user" || userRole === "manager" || userRole === "admin") {
      baseItems.push(
        { title: "Portfolio", icon: Wallet, url: "portfolio" },
        { title: "Transactions", icon: ArrowLeftRight, url: "transactions" },
        { title: "Trends", icon: BarChart3, url: "trends" }
      );
    }

    if (userRole === "user") {
      baseItems.push({ title: "Referrals", icon: Share2, url: "referrals" });
    }

    if (userRole === "admin" || userRole === "manager") {
      baseItems.push(
        { title: "Users", icon: Users, url: "users" },
        { title: "Trade Symbols", icon: TrendingUp, url: "symbols" }
      );
    }

    if (userRole === "admin") {
      baseItems.push(
        { title: "Financials", icon: DollarSign, url: "financials" },
        { title: "Settings", icon: Settings, url: "settings" }
      );
    }

    return baseItems;
  };

  const style = {
    "--sidebar-width": "16rem",
    "--sidebar-width-icon": "3rem",
  };

  return (
    <SidebarProvider defaultOpen={true} style={style as React.CSSProperties}>
      <div className="flex h-screen w-full">
        <Sidebar collapsible="icon" variant="sidebar">
          <SidebarContent>
            <SidebarGroup>
              <SidebarGroupLabel className="flex items-center gap-2 px-4 py-4">
                {appSettings?.logoUrl ? (
                  <div className="w-8 h-8 rounded-md flex items-center justify-center overflow-hidden bg-background border">
                    <img
                      src={appSettings.logoUrl}
                      alt="Logo"
                      className="max-w-full max-h-full object-contain"
                    />
                  </div>
                ) : (
                  <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-primary-foreground" />
                  </div>
                )}
                <span className="text-lg font-semibold">{appSettings?.appName || "Vestifirm"}</span>
              </SidebarGroupLabel>
              <SidebarGroupContent className="px-2">
                <SidebarMenu>
                  {getMenuItems().map((item) => (
                    <SidebarMenuItem key={item.title}>
                      <SidebarMenuButton
                        onClick={() => onNavigate(item.url)}
                        isActive={currentPage === item.url}
                        data-testid={`nav-${item.url}`}
                        className="hover-elevate"
                      >
                        <item.icon className="w-5 h-5" />
                        <span>{item.title}</span>
                      </SidebarMenuButton>
                    </SidebarMenuItem>
                  ))}
                </SidebarMenu>
              </SidebarGroupContent>
            </SidebarGroup>
          </SidebarContent>
        </Sidebar>

        <div className="flex flex-col flex-1">
          <header className="flex items-center justify-between px-6 py-4 border-b">
            <SidebarTrigger data-testid="button-sidebar-toggle" className="-ml-1" />
            
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 hover-elevate"
                  data-testid="button-user-menu"
                >
                  <Avatar className="w-8 h-8">
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {userName.substring(0, 2).toUpperCase()}
                    </AvatarFallback>
                  </Avatar>
                  <div className="text-left hidden sm:block">
                    <p className="text-sm font-medium">{userName}</p>
                    <p className="text-xs text-muted-foreground capitalize">{userRole}</p>
                  </div>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-48">
                <DropdownMenuLabel>My Account</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={onLogout} data-testid="button-logout">
                  <LogOut className="w-4 h-4 mr-2" />
                  Sign Out
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </header>

          <main className="flex-1 overflow-auto bg-background">
            {children}
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
}
