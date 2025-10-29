import { useState } from "react";
import { QueryClientProvider } from "@tanstack/react-query";
import { queryClient } from "./lib/queryClient";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import LandingPage from "./components/LandingPage";
import AuthForm from "./components/AuthForm";
import DashboardLayout from "./components/DashboardLayout";
import UserDashboard from "./components/UserDashboard";
import AdminDashboard from "./components/AdminDashboard";
import ReferralDashboard from "./components/ReferralDashboard";
import AdminSettings from "./components/AdminSettings";
import TransactionTable from "./components/TransactionTable";

type AppState = "landing" | "signin" | "signup" | "dashboard";
type UserRole = "admin" | "manager" | "user" | "invitee";

function App() {
  const [appState, setAppState] = useState<AppState>("landing");
  const [currentPage, setCurrentPage] = useState("dashboard");
  
  const [mockUser] = useState({
    name: "John Doe",
    email: "john@example.com",
    role: "user" as UserRole,
  });

  const handleCodeSubmit = (code: string) => {
    console.log("Code submitted:", code);
    if (code.startsWith("ADMIN")) {
      setAppState("signin");
    } else if (code.startsWith("NEW")) {
      setAppState("signup");
    } else {
      setAppState("signin");
    }
  };

  const handleAuthSubmit = (email: string, password: string) => {
    console.log("Auth submitted:", email, password);
    setAppState("dashboard");
  };

  const handleBack = () => {
    setAppState("landing");
  };

  const handleLogout = () => {
    console.log("Logging out");
    setAppState("landing");
    setCurrentPage("dashboard");
  };

  const renderDashboardContent = () => {
    if (mockUser.role === "admin") {
      if (currentPage === "settings") {
        return <AdminSettings />;
      }
      return <AdminDashboard />;
    }

    if (mockUser.role === "user") {
      if (currentPage === "referrals") {
        return <ReferralDashboard />;
      }
      if (currentPage === "transactions") {
        const mockTransactions = [
          { id: "1", date: "2025-10-28", type: "deposit" as const, amount: 5000, balance: 124532 },
          { id: "2", date: "2025-10-27", type: "trade" as const, symbol: "AAPL", amount: -2500, balance: 119532 },
          { id: "3", date: "2025-10-25", type: "withdrawal" as const, amount: -1000, balance: 122032 },
          { id: "4", date: "2025-10-24", type: "trade" as const, symbol: "GOOGL", amount: -3200, balance: 123032 },
          { id: "5", date: "2025-10-22", type: "deposit" as const, amount: 10000, balance: 126232 },
          { id: "6", date: "2025-10-20", type: "trade" as const, symbol: "MSFT", amount: -1500, balance: 116232 },
        ];
        return (
          <div className="p-6">
            <h1 className="text-3xl font-semibold mb-6">All Transactions</h1>
            <TransactionTable transactions={mockTransactions} title="Transaction History" />
          </div>
        );
      }
      return <UserDashboard />;
    }

    return <UserDashboard />;
  };

  if (appState === "landing") {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <LandingPage onCodeSubmit={handleCodeSubmit} />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  if (appState === "signin" || appState === "signup") {
    return (
      <QueryClientProvider client={queryClient}>
        <TooltipProvider>
          <AuthForm
            mode={appState === "signin" ? "signin" : "signup"}
            onSubmit={handleAuthSubmit}
            onBack={handleBack}
          />
          <Toaster />
        </TooltipProvider>
      </QueryClientProvider>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <DashboardLayout
          userRole={mockUser.role}
          userName={mockUser.name}
          currentPage={currentPage}
          onNavigate={setCurrentPage}
          onLogout={handleLogout}
        >
          {renderDashboardContent()}
        </DashboardLayout>
        <Toaster />
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
