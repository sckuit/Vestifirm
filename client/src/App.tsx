import { useState, useEffect } from "react";
import { QueryClientProvider, useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useToast } from "@/hooks/use-toast";
import { ThemeProvider } from "./components/ThemeProvider";
import LandingPage from "./components/LandingPage";
import AuthForm from "./components/AuthForm";
import DashboardLayout from "./components/DashboardLayout";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import ReferralDashboard from "./components/ReferralDashboard";
import AdminSettings from "./components/AdminSettings";
import TradeSymbols from "./components/TradeSymbols";
import AllTransactions from "./components/AllTransactions";
import TrendsPage from "./components/TrendsPage";
import FinancialsPage from "./components/FinancialsPage";
import UserManager from "./components/UserManager";
import ManagerPortfolio from "./components/ManagerPortfolio";
import AccountSettings from "./components/AccountSettings";
import InvitationCodeManagement from "./components/InvitationCodeManagement";
import ReferralsPage from "./components/ReferralsPage";
import UserPortfolioView from "./components/UserPortfolioView";

type AppState = "landing" | "signin" | "signup" | "dashboard";
type UserRole = "admin" | "manager" | "user" | "invitee";

interface User {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: string;
  referralCode: string | null;
  referralPoints: number;
}

function AppContent() {
  const [appState, setAppState] = useState<AppState>("landing");
  const [currentPage, setCurrentPage] = useState(() => {
    // Initialize from hash if present, otherwise default to "dashboard"
    const hash = window.location.hash.replace('#', '');
    return hash || "dashboard";
  });
  const [invitationCode, setInvitationCode] = useState<string>("");
  const { toast } = useToast();

  // Check if user is authenticated
  const { data: user, isLoading, refetch } = useQuery<User>({
    queryKey: ["/api/auth/me"],
    retry: false,
  });

  // Update app state based on authentication
  useEffect(() => {
    if (user) {
      setAppState("dashboard");
    } else if (!isLoading && appState === "dashboard") {
      setAppState("landing");
    }
  }, [user, isLoading]);

  // Listen for hash changes to sync currentPage
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace('#', '');
      if (hash) {
        setCurrentPage(hash);
      }
    };

    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  // Check invitation code mutation
  const checkCodeMutation = useMutation({
    mutationFn: async (code: string) => {
      const response = await fetch("/api/auth/check-code", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ code }),
      });
      if (!response.ok) {
        const error = await response.json();
        throw new Error(error.message);
      }
      return response.json();
    },
    onSuccess: (data) => {
      setInvitationCode(data.code);
      setAppState(data.action === "signin" ? "signin" : "signup");
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Sign in mutation
  const signinMutation = useMutation({
    mutationFn: async ({ email, password }: { email: string; password: string }) => {
      return await apiRequest("POST", "/api/auth/signin", { email, password });
    },
    onSuccess: () => {
      refetch();
      setAppState("dashboard");
      setCurrentPage("dashboard");
      window.location.hash = "dashboard";
      toast({
        title: "Success",
        description: "Signed in successfully",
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

  // Sign up mutation
  const signupMutation = useMutation({
    mutationFn: async ({ email, password, name }: { email: string; password: string; name: string }) => {
      return await apiRequest("POST", "/api/auth/signup", { 
        email, 
        password, 
        name,
        code: invitationCode 
      });
    },
    onSuccess: () => {
      refetch();
      setAppState("dashboard");
      setCurrentPage("dashboard");
      window.location.hash = "dashboard";
      toast({
        title: "Success",
        description: "Account created successfully",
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

  // Sign out mutation
  const signoutMutation = useMutation({
    mutationFn: async () => {
      return await apiRequest("POST", "/api/auth/signout", {});
    },
    onSuccess: () => {
      queryClient.clear();
      setAppState("landing");
      setCurrentPage("dashboard");
      toast({
        title: "Success",
        description: "Signed out successfully",
      });
    },
  });

  const handleCodeSubmit = (code: string) => {
    checkCodeMutation.mutate(code);
  };

  const handleAuthSubmit = (email: string, password: string, name?: string) => {
    if (appState === "signin") {
      signinMutation.mutate({ email, password });
    } else if (appState === "signup" && name) {
      signupMutation.mutate({ email, password, name });
    }
  };

  const handleBack = () => {
    setAppState("landing");
    setInvitationCode("");
  };

  const handleLogout = () => {
    signoutMutation.mutate();
  };

  const renderDashboardContent = () => {
    if (!user) return null;

    // Account settings shared by all roles
    if (currentPage === "settings") {
      return <AccountSettings />;
    }

    // Referrals page shared by all authenticated users
    if (currentPage === "referrals") {
      return <ReferralsPage />;
    }

    // User portfolio view (admin and manager only)
    if (currentPage.startsWith("user-portfolio-") && (user.role === "admin" || user.role === "manager")) {
      return <UserPortfolioView />;
    }

    // Admin-specific pages
    if (user.role === "admin") {
      if (currentPage === "financials") {
        return <FinancialsPage />;
      }
      if (currentPage === "symbols") {
        return <TradeSymbols />;
      }
      if (currentPage === "users") {
        return <UserManager />;
      }
      if (currentPage === "invitation-codes") {
        return <InvitationCodeManagement />;
      }
      if (currentPage === "app-settings") {
        return <AdminSettings />;
      }
      if (currentPage === "dashboard") {
        return <AdminDashboard />;
      }
    }

    // Manager-specific pages
    if (user.role === "manager") {
      if (currentPage === "symbols") {
        return <TradeSymbols />;
      }
      if (currentPage === "users") {
        return <UserManager />;
      }
      if (currentPage === "invitation-codes") {
        return <InvitationCodeManagement />;
      }
      if (currentPage === "portfolio") {
        return <ManagerPortfolio />;
      }
      if (currentPage === "dashboard") {
        return <AdminDashboard />;
      }
    }

    // User-specific pages
    if (user.role === "user") {
      if (currentPage === "dashboard") {
        return <UserDashboard />;
      }
    }

    // Shared pages for all roles
    if (currentPage === "transactions") {
      return <AllTransactions />;
    }
    
    if (currentPage === "trends") {
      return <TrendsPage />;
    }
    
    if (currentPage === "portfolio") {
      return <UserDashboard />;
    }

    // Default dashboard for all roles
    return <UserDashboard />;
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg">Loading...</div>
      </div>
    );
  }

  if (appState === "landing") {
    return (
      <LandingPage onCodeSubmit={handleCodeSubmit} />
    );
  }

  if (appState === "signin" || appState === "signup") {
    return (
      <AuthForm
        mode={appState === "signin" ? "signin" : "signup"}
        onSubmit={handleAuthSubmit}
        onBack={handleBack}
      />
    );
  }

  if (appState === "dashboard" && user) {
    const handleNavigate = (page: string) => {
      setCurrentPage(page);
      window.location.hash = page;
    };

    return (
      <DashboardLayout
        userRole={user.role}
        userName={user.name}
        currentPage={currentPage}
        onNavigate={handleNavigate}
        onLogout={handleLogout}
      >
        {renderDashboardContent()}
      </DashboardLayout>
    );
  }

  return null;
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <AppContent />
          <Toaster />
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
