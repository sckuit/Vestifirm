import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { AppSettings } from "@shared/schema";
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
  Menu,
  Ticket,
  User,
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
import { cn } from "@/lib/utils";
import { ThemeToggle } from "./ThemeToggle";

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
  const [sidebarOpen, setSidebarOpen] = useState(false);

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
        { title: "Trends", icon: BarChart3, url: "trends" },
        { title: "Referrals", icon: Share2, url: "referrals" }
      );
    }

    if (userRole === "admin" || userRole === "manager") {
      baseItems.push(
        { title: "Users", icon: Users, url: "users" },
        { title: "Invitation Codes", icon: Ticket, url: "invitation-codes" },
        { title: "Trade Symbols", icon: TrendingUp, url: "symbols" }
      );
    }

    if (userRole === "admin") {
      baseItems.push(
        { title: "Financials", icon: DollarSign, url: "financials" },
        { title: "App Settings", icon: Settings, url: "app-settings" }
      );
    }

    // Settings for all users (personal account settings)
    baseItems.push(
      { title: "Settings", icon: User, url: "settings" }
    );

    return baseItems;
  };

  const menuItems = getMenuItems();

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar */}
      <aside
        className={cn(
          "bg-sidebar text-sidebar-foreground flex flex-col border-r transition-all duration-300 ease-in-out",
          sidebarOpen ? "w-64" : "w-16",
          "relative z-50"
        )}
        data-testid="sidebar"
      >
        {/* Logo Section */}
        <div className="flex items-center gap-3 px-4 py-4 border-b">
          {appSettings?.logoUrl ? (
            <div className="w-8 h-8 rounded-md flex items-center justify-center overflow-hidden bg-background border flex-shrink-0">
              <img
                src={appSettings.logoUrl}
                alt="Logo"
                className="max-w-full max-h-full object-contain"
                data-testid="img-app-logo"
              />
            </div>
          ) : (
            <div className="w-8 h-8 rounded-md bg-primary flex items-center justify-center flex-shrink-0">
              <TrendingUp className="w-5 h-5 text-primary-foreground" />
            </div>
          )}
          {sidebarOpen && (
            <span className="text-lg font-semibold whitespace-nowrap">
              {appSettings?.appName || "Vestifirm"}
            </span>
          )}
        </div>

        {/* Menu Items */}
        <nav className="flex-1 overflow-y-auto p-2">
          <div className="space-y-1">
            {menuItems.map((item) => (
              <button
                key={item.title}
                onClick={() => onNavigate(item.url)}
                data-testid={`nav-${item.url}`}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors hover-elevate active-elevate-2",
                  currentPage === item.url
                    ? "bg-sidebar-accent text-sidebar-accent-foreground font-medium"
                    : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
                )}
              >
                <item.icon className="w-5 h-5 flex-shrink-0" />
                {sidebarOpen && <span className="whitespace-nowrap">{item.title}</span>}
              </button>
            ))}
          </div>
        </nav>
      </aside>

      {/* Main Content Area */}
      <div className="flex flex-col flex-1 min-w-0">
        {/* Header */}
        <header className="flex items-center justify-between px-6 py-4 border-b bg-background">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setSidebarOpen(!sidebarOpen)}
            data-testid="button-sidebar-toggle"
            className="hover-elevate active-elevate-2"
          >
            <Menu className="w-5 h-5" />
          </Button>

          <div className="flex items-center gap-2">
            <ThemeToggle />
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
              <DropdownMenuItem onClick={() => onNavigate("settings")} data-testid="button-account-settings">
                <Settings className="w-4 h-4 mr-2" />
                Account Settings
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onLogout} data-testid="button-logout">
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 overflow-auto bg-background">
          {children}
        </main>
      </div>
    </div>
  );
}
