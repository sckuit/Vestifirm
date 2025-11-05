import type { Express, Request, Response } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { hashPassword, comparePassword, requireAuth, requireRole } from "./auth";
import { z } from "zod";
import { randomBytes } from "crypto";
import type { InsertUser } from "@shared/schema";
import { insertInvitationCodeSchema } from "@shared/schema";

// Zod schema for user-created referral codes - restricted to invitee role only
const referralCodeCreationSchema = z.object({
  code: z.string().min(1, "Code is required").trim(),
  role: z.literal("invitee", { 
    errorMap: () => ({ message: "You can only create codes for 'invitee' role" })
  }),
  maxUses: z.coerce.number().int().min(1, "Max uses must be a positive integer").default(1),
  status: z.literal("active").default("active"),
  createdBy: z.string(),
  expiresAt: z.coerce.date().nullable().optional()
    .refine((date) => {
      if (!date) return true;
      return date > new Date();
    }, { message: "Expiration date must be in the future" }),
});

export async function registerRoutes(app: Express): Promise<Server> {
  // ===== Auth Routes =====
  
  // Check invitation code and determine action (signin or signup)
  app.post("/api/auth/check-code", async (req: Request, res: Response) => {
    try {
      const { code } = req.body;
      
      if (!code) {
        return res.status(400).json({ message: "Invitation code is required" });
      }

      const invitationCode = await storage.getInvitationCode(code);
      
      if (!invitationCode) {
        return res.status(404).json({ message: "Invalid invitation code" });
      }

      if (invitationCode.status !== "active") {
        return res.status(400).json({ message: "This invitation code is no longer active" });
      }

      if (invitationCode.currentUses >= invitationCode.maxUses) {
        return res.status(400).json({ message: "This invitation code has reached its usage limit" });
      }

      // Determine action based on role
      const action = invitationCode.role === "invitee" ? "signup" : "signin";
      
      res.json({
        action,
        role: invitationCode.role,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Sign up new user
  app.post("/api/auth/signup", async (req: Request, res: Response) => {
    try {
      const { email, password, name, code } = req.body;
      
      if (!email || !password || !name || !code) {
        return res.status(400).json({ message: "All fields are required" });
      }

      // Verify invitation code
      const invitationCode = await storage.getInvitationCode(code);
      
      if (!invitationCode || invitationCode.status !== "active") {
        return res.status(400).json({ message: "Invalid or inactive invitation code" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Determine user status based on role
      const status = invitationCode.role === "invitee" ? "pending" : "active";

      // Create user
      const user = await storage.createUser({
        email,
        passwordHash,
        name,
        role: invitationCode.role,
        status,
        referralCode: invitationCode.role === "user" ? `USER${randomBytes(4).toString('hex').toUpperCase()}` : null,
      });

      // Increment code usage
      await storage.incrementCodeUsage(code);

      // Create referral if the code was created by a user
      if (invitationCode.createdBy) {
        const referrer = await storage.getUser(invitationCode.createdBy);
        if (referrer && referrer.role === "user") {
          // Create referral record
          await storage.createReferral({
            referrerUserId: referrer.id,
            refereeEmail: email,
            codeUsed: code,
            status: "pending",
          });
        }
      }

      // Create session for non-invitee users
      if (status === "active") {
        req.session.userId = user.id;
      }

      res.json({
        message: status === "pending" 
          ? "Account created successfully. Awaiting approval from admin." 
          : "Account created successfully",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Sign in existing user
  app.post("/api/auth/signin", async (req: Request, res: Response) => {
    try {
      const { email, password } = req.body;
      
      if (!email || !password) {
        return res.status(400).json({ message: "Email and password are required" });
      }

      // Find user
      const user = await storage.getUserByEmail(email);
      if (!user) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Check if user status is active
      if (user.status !== "active") {
        return res.status(403).json({ 
          message: user.status === "pending" 
            ? "Your account is pending approval" 
            : "Your account has been rejected"
        });
      }

      // Verify password
      const isValidPassword = await comparePassword(password, user.passwordHash);
      if (!isValidPassword) {
        return res.status(401).json({ message: "Invalid credentials" });
      }

      // Create session
      req.session.userId = user.id;

      res.json({
        message: "Signed in successfully",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
          referralCode: user.referralCode,
          referralPoints: user.referralPoints,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update user profile
  app.patch("/api/auth/profile", requireAuth, async (req: Request, res: Response) => {
    try {
      const { name, email, currentPassword, newPassword } = req.body;
      const userId = req.session.userId!;

      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const updates: any = {};

      if (name && name !== user.name) {
        updates.name = name;
      }

      if (email && email !== user.email) {
        const existingUser = await storage.getUserByEmail(email);
        if (existingUser && existingUser.id !== userId) {
          return res.status(400).json({ message: "Email already in use" });
        }
        updates.email = email;
      }

      if (newPassword) {
        if (!currentPassword) {
          return res.status(400).json({ message: "Current password is required" });
        }

        const isValidPassword = await comparePassword(currentPassword, user.passwordHash);
        if (!isValidPassword) {
          return res.status(401).json({ message: "Current password is incorrect" });
        }

        updates.passwordHash = await hashPassword(newPassword);
      }

      if (Object.keys(updates).length === 0) {
        return res.json({ message: "No changes to update" });
      }

      const updatedUser = await storage.updateUser(userId, updates);
      if (!updatedUser) {
        return res.status(500).json({ message: "Failed to update user" });
      }

      res.json({
        message: "Profile updated successfully",
        user: {
          id: updatedUser.id,
          email: updatedUser.email,
          name: updatedUser.name,
          role: updatedUser.role,
          status: updatedUser.status,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Sign out
  app.post("/api/auth/signout", (req: Request, res: Response) => {
    req.session.destroy((err) => {
      if (err) {
        return res.status(500).json({ message: "Failed to sign out" });
      }
      res.json({ message: "Signed out successfully" });
    });
  });

  // Get current user
  app.get("/api/auth/me", requireAuth, async (req: Request, res: Response) => {
    try {
      const user = await storage.getUser(req.session.userId!);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        tradingEnabled: user.tradingEnabled,
        referralCode: user.referralCode,
        referralPoints: user.referralPoints,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== Invitation Code Routes (Admin/Manager only) =====
  
  // Get all invitation codes
  app.get("/api/invitation-codes", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const codes = await storage.getAllInvitationCodes();
      res.json(codes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create invitation code
  app.post("/api/invitation-codes", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { code, role, maxUses, expiresAt } = req.body;
      
      if (!code || !role) {
        return res.status(400).json({ message: "Code and role are required" });
      }

      const newCode = await storage.createInvitationCode({
        code,
        role,
        maxUses: maxUses || 1,
        status: "active",
        createdBy: req.session.userId!,
        expiresAt: expiresAt ? new Date(expiresAt) : null,
      });

      res.json(newCode);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update invitation code
  app.patch("/api/invitation-codes/:id", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { code, role, maxUses, status, expiresAt } = req.body;
      
      const updates: Partial<any> = {};
      if (code !== undefined) updates.code = code;
      if (role !== undefined) updates.role = role;
      if (maxUses !== undefined) updates.maxUses = maxUses;
      if (status !== undefined) updates.status = status;
      if (expiresAt !== undefined) updates.expiresAt = expiresAt ? new Date(expiresAt) : null;

      const updatedCode = await storage.updateInvitationCode(id, updates);
      
      if (!updatedCode) {
        return res.status(404).json({ message: "Invitation code not found" });
      }

      res.json(updatedCode);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete invitation code
  app.delete("/api/invitation-codes/:id", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const success = await storage.deleteInvitationCode(id);
      
      if (!success) {
        return res.status(404).json({ message: "Invitation code not found" });
      }

      res.json({ message: "Invitation code deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== Referral Routes (All authenticated users) =====
  
  // Get codes created by current user
  app.get("/api/referrals/codes", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      
      // Check authenticated user's role - invitees cannot access referral codes
      const currentUser = await storage.getUser(userId);
      if (!currentUser || currentUser.role === "invitee") {
        return res.status(403).json({ message: "Invitees cannot access referral codes" });
      }
      
      const codes = await storage.getInvitationCodesByCreator(userId);
      res.json(codes);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create invitation code (user-generated for referrals)
  app.post("/api/referrals/codes", requireAuth, async (req: Request, res: Response) => {
    try {
      const userId = req.session.userId!;
      
      // Check authenticated user's role - invitees cannot create codes
      const currentUser = await storage.getUser(userId);
      if (!currentUser) {
        return res.status(403).json({ message: "User not found" });
      }
      if (currentUser.role === "invitee") {
        return res.status(403).json({ message: "Invitees cannot create referral codes" });
      }
      
      // Validate request body using Zod schema
      const validationResult = referralCodeCreationSchema.safeParse({
        ...req.body,
        createdBy: userId,
      });
      if (!validationResult.success) {
        const errorMessage = validationResult.error.errors[0]?.message || "Invalid request data";
        return res.status(400).json({ message: errorMessage });
      }

      const { code, role, maxUses, expiresAt } = validationResult.data;

      const newCode = await storage.createInvitationCode({
        code,
        role,
        maxUses,
        status: "active",
        createdBy: userId,
        expiresAt: expiresAt || null,
      });

      res.json(newCode);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== User Management Routes (Admin/Manager only) =====
  
  // Get all users
  app.get("/api/users", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      res.json(users.map(u => ({
        id: u.id,
        email: u.email,
        name: u.name,
        role: u.role,
        status: u.status,
        tradingEnabled: u.tradingEnabled,
        referralPoints: u.referralPoints,
        createdAt: u.createdAt,
      })));
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create user manually (Admin only)
  app.post("/api/users", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { email, password, name, role, status } = req.body;
      
      if (!email || !password || !name || !role) {
        return res.status(400).json({ message: "Email, password, name, and role are required" });
      }

      // Validate role
      if (!["admin", "manager", "user", "invitee"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      // Check if user already exists
      const existingUser = await storage.getUserByEmail(email);
      if (existingUser) {
        return res.status(400).json({ message: "User with this email already exists" });
      }

      // Hash password
      const passwordHash = await hashPassword(password);

      // Create user
      const user = await storage.createUser({
        email,
        passwordHash,
        name,
        role,
        status: status || "active",
        referralCode: role === "user" ? `USER${randomBytes(4).toString('hex').toUpperCase()}` : null,
      });

      res.json({
        message: "User created successfully",
        user: {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
          status: user.status,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update user (Admin only)
  app.patch("/api/users/:id", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { email, name, role, status, password } = req.body;

      // Validate role if provided
      if (role && !["admin", "manager", "user", "invitee"].includes(role)) {
        return res.status(400).json({ message: "Invalid role" });
      }

      // Validate status if provided
      if (status && !["active", "pending", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      // Check if user exists
      const existingUser = await storage.getUser(id);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // If email is being changed, check if new email is already in use
      if (email && email !== existingUser.email) {
        const emailInUse = await storage.getUserByEmail(email);
        if (emailInUse) {
          return res.status(400).json({ message: "Email is already in use" });
        }
      }

      // Build update object
      const updates: Partial<InsertUser> = {};
      if (email) updates.email = email;
      if (name) updates.name = name;
      if (role) updates.role = role as "admin" | "manager" | "user" | "invitee";
      if (status) updates.status = status as "active" | "pending" | "rejected";
      if (password) updates.passwordHash = await hashPassword(password);

      const user = await storage.updateUser(id, updates);

      res.json({
        message: "User updated successfully",
        user: {
          id: user!.id,
          email: user!.email,
          name: user!.name,
          role: user!.role,
          status: user!.status,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Toggle trading for user (Admin only)
  app.patch("/api/users/:id/toggle-trading", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Check if user exists
      const existingUser = await storage.getUser(id);
      if (!existingUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Toggle trading_enabled
      const newTradingStatus = !existingUser.tradingEnabled;
      const user = await storage.updateUser(id, {
        tradingEnabled: newTradingStatus,
      });

      res.json({
        message: `Trading ${newTradingStatus ? 'enabled' : 'disabled'} for user`,
        user: {
          id: user!.id,
          email: user!.email,
          name: user!.name,
          tradingEnabled: user!.tradingEnabled,
        },
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete user (Admin only)
  app.delete("/api/users/:id", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;

      // Prevent deleting yourself
      if (id === req.session.userId) {
        return res.status(400).json({ message: "You cannot delete your own account" });
      }

      const deleted = await storage.deleteUser(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({ message: "User deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Approve/reject invitee
  app.patch("/api/users/:id/status", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!["active", "rejected"].includes(status)) {
        return res.status(400).json({ message: "Invalid status" });
      }

      const user = await storage.updateUserStatus(id, status);
      
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json(user);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== Portfolio Routes =====
  
  // Get user's portfolios
  app.get("/api/portfolios", requireAuth, async (req: Request, res: Response) => {
    try {
      const portfolios = await storage.getUserPortfolios(req.session.userId!);
      res.json(portfolios);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create portfolio
  app.post("/api/portfolios", requireRole("admin", "manager", "user"), async (req: Request, res: Response) => {
    try {
      const { name } = req.body;
      
      if (!name) {
        return res.status(400).json({ message: "Portfolio name is required" });
      }

      const portfolio = await storage.createPortfolio({
        userId: req.session.userId!,
        name,
      });

      res.json(portfolio);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== Transaction Routes =====
  
  // Get user's transactions
  app.get("/api/transactions", requireAuth, async (req: Request, res: Response) => {
    try {
      const currentUser = await storage.getUser(req.session.userId!);
      
      let transactions;
      if (currentUser?.role === "admin" || currentUser?.role === "manager") {
        // Admin and Manager can see all transactions with creator info
        transactions = await storage.getAllTransactions();
        
        // Enrich transactions with creator and user names
        const enrichedTransactions = await Promise.all(transactions.map(async (t) => {
          const owner = await storage.getUser(t.userId);
          const creator = t.createdBy ? await storage.getUser(t.createdBy) : null;
          
          return {
            ...t,
            ownerName: owner?.name || "Unknown",
            creatorName: creator?.name || owner?.name || "Unknown",
          };
        }));
        
        res.json(enrichedTransactions);
      } else {
        transactions = await storage.getUserTransactions(req.session.userId!);
        res.json(transactions);
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create transaction for a user (manager/admin only)
  app.post("/api/transactions/create-for-user", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { userId, type, amount, symbol, description } = req.body;
      
      if (!userId || !type || amount === undefined) {
        return res.status(400).json({ message: "userId, type, and amount are required" });
      }

      // Get the target user
      const targetUser = await storage.getUser(userId);
      if (!targetUser) {
        return res.status(404).json({ message: "User not found" });
      }

      // Get the creator user to check their role
      const creator = await storage.getUser(req.session.userId!);
      if (!creator) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Get user's current balance from latest approved transactions only
      const userTransactions = await storage.getUserTransactions(userId);
      const approvedTransactions = userTransactions.filter(t => t.status === "approved");
      const currentBalance = approvedTransactions.length > 0 
        ? parseFloat(approvedTransactions[0].balanceAfter)
        : 0;

      // Calculate new balance
      let newBalance = currentBalance;
      if (type === "deposit") {
        newBalance += Math.abs(parseFloat(amount));
      } else if (type === "withdrawal") {
        newBalance -= Math.abs(parseFloat(amount));
      } else if (type === "trade") {
        // For trades, amount can be positive or negative
        newBalance += parseFloat(amount);
      }

      // Admins create approved transactions, managers create pending ones
      const status = creator.role === "admin" ? "approved" : "pending";

      // Create transaction
      const transaction = await storage.createTransaction({
        userId,
        type: type as "deposit" | "withdrawal" | "trade",
        amount: amount.toString(),
        symbol,
        balanceAfter: newBalance.toString(),
        description,
        status,
        createdBy: req.session.userId, // Track who created it
        transactionDate: new Date(),
      });

      res.json(transaction);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create transaction
  app.post("/api/transactions", requireRole("admin", "manager", "user"), async (req: Request, res: Response) => {
    try {
      const { type, symbol, portfolioId, description, quantity, pricePerShare, direction, fundingSource } = req.body;
      
      if (!type) {
        return res.status(400).json({ message: "Type is required" });
      }

      // Get the current user
      const user = await storage.getUser(req.session.userId!);
      if (!user) {
        return res.status(401).json({ message: "Unauthorized" });
      }

      // Validate trading is enabled for trade transactions
      if (type === "trade" && !user.tradingEnabled) {
        return res.status(403).json({ message: "Trading is not enabled for your account. Please contact an administrator." });
      }

      // Validate trade-specific fields and calculate amount server-side
      let calculatedAmount: number;
      if (type === "trade") {
        if (!symbol) {
          return res.status(400).json({ message: "Symbol is required for trade transactions" });
        }
        if (!quantity || !pricePerShare || !direction) {
          return res.status(400).json({ message: "Quantity, price per share, and direction are required for trades" });
        }
        if (!["buy", "sell"].includes(direction)) {
          return res.status(400).json({ message: "Direction must be 'buy' or 'sell'" });
        }
        
        // Server calculates trade amount from quantity * price * direction
        const qty = parseFloat(quantity);
        const price = parseFloat(pricePerShare);
        
        if (isNaN(qty) || qty <= 0) {
          return res.status(400).json({ message: "Quantity must be a positive number" });
        }
        if (isNaN(price) || price <= 0) {
          return res.status(400).json({ message: "Price per share must be a positive number" });
        }
        
        // Buy = negative (cash out), Sell = positive (cash in)
        calculatedAmount = qty * price * (direction === "buy" ? -1 : 1);
      } else if (type === "deposit") {
        // Deposits must have positive amount from user input
        const amount = parseFloat(req.body.amount);
        if (isNaN(amount) || amount <= 0) {
          return res.status(400).json({ message: "Deposit amount must be a positive number" });
        }
        calculatedAmount = amount;
      } else if (type === "withdrawal") {
        // Withdrawals must have negative amount
        const amount = parseFloat(req.body.amount);
        if (isNaN(amount) || amount >= 0) {
          return res.status(400).json({ message: "Withdrawal amount must be a negative number" });
        }
        calculatedAmount = amount;
      } else {
        return res.status(400).json({ message: "Invalid transaction type" });
      }

      // Calculate current balance from approved transactions only (server-side, never trust client)
      const userTransactions = await storage.getUserTransactions(req.session.userId!);
      const approvedTransactions = userTransactions.filter(t => t.status === "approved");
      const currentBalance = approvedTransactions.length > 0 
        ? parseFloat(approvedTransactions[0].balanceAfter) 
        : 0;

      // Validate sufficient balance for existing balance funding (server-side check)
      if (type === "trade" && direction === "buy" && fundingSource === "existing_balance") {
        const tradeAmount = Math.abs(calculatedAmount);
        if (currentBalance < tradeAmount) {
          return res.status(400).json({ 
            message: `Insufficient balance. You need $${tradeAmount.toFixed(2)} but only have $${currentBalance.toFixed(2)}.` 
          });
        }
      }

      // Admins create approved transactions, others create pending ones
      const status = user.role === "admin" ? "approved" : "pending";

      // If using new deposit for a buy trade, create both deposit and trade transactions
      if (type === "trade" && direction === "buy" && fundingSource === "new_deposit") {
        const depositAmount = Math.abs(calculatedAmount);
        let balanceAfterDeposit = currentBalance + depositAmount;
        
        // Create deposit transaction (always positive amount)
        const depositTransaction = await storage.createTransaction({
          userId: req.session.userId!,
          portfolioId: portfolioId || null,
          type: "deposit",
          amount: depositAmount.toFixed(2),
          symbol: null,
          balanceAfter: balanceAfterDeposit.toFixed(2),
          description: `Deposit for ${symbol} trade`,
          status,
          createdBy: req.session.userId,
          quantity: null,
          pricePerShare: null,
          direction: null,
          fundingSource: null,
          transactionDate: new Date(),
        });

        // Create trade transaction - balance after both deposit and trade
        const balanceAfterTrade = balanceAfterDeposit + calculatedAmount; // deposit adds, buy subtracts
        const tradeTransaction = await storage.createTransaction({
          userId: req.session.userId!,
          portfolioId: portfolioId || null,
          type: "trade",
          amount: calculatedAmount.toFixed(2),
          symbol: symbol || null,
          balanceAfter: balanceAfterTrade.toFixed(2),
          description: description || null,
          status,
          createdBy: req.session.userId,
          quantity: quantity.toString(),
          pricePerShare: pricePerShare.toString(),
          direction: direction,
          fundingSource: fundingSource,
          transactionDate: new Date(),
        });

        res.json({ deposit: depositTransaction, trade: tradeTransaction });
      } else {
        // Normal transaction creation - calculate balance server-side
        const balanceAfter = currentBalance + calculatedAmount;

        const transaction = await storage.createTransaction({
          userId: req.session.userId!,
          portfolioId: portfolioId || null,
          type: type as "deposit" | "withdrawal" | "trade",
          amount: calculatedAmount.toFixed(2),
          symbol: symbol || null,
          balanceAfter: balanceAfter.toFixed(2),
          description: description || null,
          status,
          createdBy: req.session.userId,
          quantity: quantity ? quantity.toString() : null,
          pricePerShare: pricePerShare ? pricePerShare.toString() : null,
          direction: direction || null,
          fundingSource: type === "trade" && direction ? fundingSource : null,
          transactionDate: new Date(),
        });

        res.json(transaction);
      }
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get pending transactions (Admin and Manager)
  app.get("/api/transactions/pending", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const allTransactions = await storage.getAllTransactions();
      const pendingTransactions = allTransactions.filter(t => t.status === "pending");
      
      // Enrich with user information
      const enrichedTransactions = await Promise.all(pendingTransactions.map(async (t) => {
        const user = await storage.getUser(t.userId);
        const creator = t.createdBy ? await storage.getUser(t.createdBy) : null;
        
        return {
          ...t,
          userName: user?.name || "Unknown",
          userEmail: user?.email || "Unknown",
          creatorName: creator?.name || user?.name || "Self",
        };
      }));
      
      // Sort by most recent first
      enrichedTransactions.sort((a, b) => 
        new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
      );
      
      res.json(enrichedTransactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Approve transaction (Admin and Manager)
  app.patch("/api/transactions/:id/approve", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateTransactionStatus(id, "approved");
      
      if (!updated) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      res.json({ message: "Transaction approved successfully", transaction: updated });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Reject transaction (Admin and Manager)
  app.patch("/api/transactions/:id/reject", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const updated = await storage.updateTransactionStatus(id, "rejected");
      
      if (!updated) {
        return res.status(404).json({ message: "Transaction not found" });
      }
      
      res.json({ message: "Transaction rejected successfully", transaction: updated });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== Trade Symbols Routes (Admin/Manager only) =====
  
  // Get all trade symbols
  app.get("/api/trade-symbols", requireAuth, async (req: Request, res: Response) => {
    try {
      const symbols = await storage.getAllTradeSymbols();
      res.json(symbols);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create trade symbol
  app.post("/api/trade-symbols", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { symbol, name, exchange } = req.body;
      
      if (!symbol || !name) {
        return res.status(400).json({ message: "Symbol and name are required" });
      }

      const tradeSymbol = await storage.createTradeSymbol({
        symbol: symbol.toUpperCase(),
        name,
        exchange: exchange || "NASDAQ",
        addedBy: req.session.userId!,
      });

      res.json(tradeSymbol);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Delete trade symbol
  app.delete("/api/trade-symbols/:id", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { id } = req.params;
      const deleted = await storage.deleteTradeSymbol(id);
      
      if (!deleted) {
        return res.status(404).json({ message: "Symbol not found" });
      }

      res.json({ message: "Symbol deleted successfully" });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== Referral Routes (User only) =====
  
  // Get user's referrals
  app.get("/api/referrals", requireRole("user"), async (req: Request, res: Response) => {
    try {
      const referrals = await storage.getUserReferrals(req.session.userId!);
      res.json(referrals);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Create referral (track when someone uses a referral code)
  app.post("/api/referrals", requireAuth, async (req: Request, res: Response) => {
    try {
      const { refereeEmail, codeUsed } = req.body;
      
      if (!refereeEmail || !codeUsed) {
        return res.status(400).json({ message: "Referee email and code are required" });
      }

      const referral = await storage.createReferral({
        referrerUserId: req.session.userId!,
        refereeEmail,
        codeUsed,
        status: "pending",
      });

      res.json(referral);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // ===== App Settings Routes (Admin only) =====
  
  // Get app settings
  app.get("/api/settings", async (req: Request, res: Response) => {
    try {
      const settings = await storage.getAppSettings();
      res.json(settings || {
        appName: "Vestifirm",
        tagline: "Track Your Financial Future",
        contactEmail: null,
        contactPhone: null,
        description: null,
        logoUrl: null,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Update app settings
  app.patch("/api/settings", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { appName, tagline, contactEmail, contactPhone, description, logoUrl, platformRevenueRate } = req.body;
      
      const settings = await storage.updateAppSettings({
        appName,
        tagline,
        contactEmail,
        contactPhone,
        description,
        logoUrl,
        platformRevenueRate,
      });

      res.json(settings);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Generate favicons from uploaded logo
  app.post("/api/settings/generate-favicons", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const { logoBase64 } = req.body;
      
      if (!logoBase64 || !logoBase64.startsWith('data:image/')) {
        return res.status(400).json({ message: "Invalid logo data" });
      }

      // Extract base64 data
      const base64Data = logoBase64.replace(/^data:image\/\w+;base64,/, '');
      let buffer: Buffer;
      
      try {
        buffer = Buffer.from(base64Data, 'base64');
        
        // Validate buffer size (max 5MB before processing)
        if (buffer.length > 5 * 1024 * 1024) {
          return res.status(400).json({ message: "Image too large (max 5MB)" });
        }
      } catch (error) {
        return res.status(400).json({ message: "Invalid base64 data" });
      }

      // Dynamic import of sharp
      const sharp = (await import('sharp')).default;

      // Validate that sharp can process this image
      try {
        await sharp(buffer).metadata();
      } catch (error) {
        return res.status(400).json({ message: "Invalid image format" });
      }

      // Generate different favicon sizes
      const sizes = [16, 32, 192, 512];
      const faviconPromises = sizes.map(async (size) => {
        const resizedBuffer = await sharp(buffer)
          .resize(size, size, { fit: 'contain', background: { r: 0, g: 0, b: 0, alpha: 0 } })
          .png()
          .toBuffer();
        
        const fs = await import('fs/promises');
        const path = await import('path');
        const faviconPath = path.join(process.cwd(), 'client', 'public', `favicon-${size}x${size}.png`);
        await fs.writeFile(faviconPath, resizedBuffer);
        return size;
      });

      await Promise.all(faviconPromises);

      // Also create a standard favicon.ico (using 32x32)
      const fs = await import('fs/promises');
      const path = await import('path');
      const favicon32Path = path.join(process.cwd(), 'client', 'public', 'favicon-32x32.png');
      const faviconIcoPath = path.join(process.cwd(), 'client', 'public', 'favicon.ico');
      await fs.copyFile(favicon32Path, faviconIcoPath);

      res.json({ message: "Favicons generated successfully", sizes });
    } catch (error: any) {
      console.error('Favicon generation error:', error);
      res.status(500).json({ message: `Failed to generate favicons: ${error.message}` });
    }
  });

  // ===== Analytics Routes =====
  
  // Get platform analytics (Admin only)
  app.get("/api/analytics/platform", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      const transactions = await storage.getAllTransactions();
      
      // Only count approved transactions for analytics
      const approvedTransactions = transactions.filter(t => t.status === "approved");
      
      const totalUsers = users.length;
      const activeUsers = users.filter(u => u.status === "active").length;
      const pendingUsers = users.filter(u => u.status === "pending").length;
      
      const totalTransactions = approvedTransactions.length;
      const totalVolume = approvedTransactions.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      
      // Calculate platform AUM (sum of all positive balances from approved transactions)
      const latestBalances = new Map<string, number>();
      approvedTransactions.forEach(t => {
        latestBalances.set(t.userId, parseFloat(t.balanceAfter));
      });
      const platformAUM = Array.from(latestBalances.values()).reduce((sum, balance) => sum + balance, 0);

      res.json({
        totalUsers,
        activeUsers,
        pendingUsers,
        totalTransactions,
        totalVolume,
        platformAUM,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get user analytics
  app.get("/api/analytics/user", requireAuth, async (req: Request, res: Response) => {
    try {
      const transactions = await storage.getUserTransactions(req.session.userId!);
      const portfolios = await storage.getUserPortfolios(req.session.userId!);
      
      // Separate approved and pending transactions
      const approvedTransactions = transactions.filter(t => t.status === "approved");
      const pendingTransactions = transactions.filter(t => t.status === "pending");
      
      // Approved transaction breakdowns
      const deposits = approvedTransactions.filter(t => t.type === "deposit");
      const withdrawals = approvedTransactions.filter(t => t.type === "withdrawal");
      const trades = approvedTransactions.filter(t => t.type === "trade");
      
      const totalDeposits = deposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalWithdrawals = Math.abs(withdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));
      
      // Pending transaction breakdowns
      const pendingDeposits = pendingTransactions.filter(t => t.type === "deposit");
      const pendingWithdrawals = pendingTransactions.filter(t => t.type === "withdrawal");
      const pendingTrades = pendingTransactions.filter(t => t.type === "trade");
      
      const totalPendingDeposits = pendingDeposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalPendingWithdrawals = Math.abs(pendingWithdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));
      
      const currentBalance = approvedTransactions.length > 0 ? parseFloat(approvedTransactions[0].balanceAfter) : 0;
      
      // Calculate balance percentage change (profit/loss relative to net deposits)
      const netDeposits = totalDeposits - totalWithdrawals;
      let balanceChangePercent = 0;
      if (netDeposits > 0) {
        balanceChangePercent = ((currentBalance - netDeposits) / netDeposits) * 100;
      }

      res.json({
        portfolioCount: portfolios.length,
        totalDeposits,
        totalWithdrawals,
        currentBalance,
        balanceChangePercent,
        totalTransactions: approvedTransactions.length,
        pendingTransactions: pendingTransactions.length,
        deposits: deposits.length,
        withdrawals: withdrawals.length,
        trades: trades.length,
        // Pending breakdowns
        pendingDepositsCount: pendingDeposits.length,
        pendingDepositsTotal: totalPendingDeposits,
        pendingWithdrawalsCount: pendingWithdrawals.length,
        pendingWithdrawalsTotal: totalPendingWithdrawals,
        pendingTradesCount: pendingTrades.length,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get user trends data for charts
  app.get("/api/analytics/trends", requireAuth, async (req: Request, res: Response) => {
    try {
      const transactions = await storage.getUserTransactions(req.session.userId!);
      
      // Only use approved transactions for trends
      const approvedTransactions = transactions.filter(t => t.status === "approved");
      
      // Sort transactions by date (oldest first for trend calculation)
      const sortedTransactions = [...approvedTransactions].sort((a, b) => 
        new Date(a.transactionDate).getTime() - new Date(b.transactionDate).getTime()
      );

      // Group transactions by date for volume chart
      const volumeByDate = new Map<string, { date: string; deposits: number; withdrawals: number; trades: number }>();
      
      sortedTransactions.forEach(t => {
        const date = new Date(t.transactionDate).toISOString().split('T')[0];
        const existing = volumeByDate.get(date) || { date, deposits: 0, withdrawals: 0, trades: 0 };
        
        if (t.type === "deposit") existing.deposits++;
        if (t.type === "withdrawal") existing.withdrawals++;
        if (t.type === "trade") existing.trades++;
        
        volumeByDate.set(date, existing);
      });

      // Balance progression for line chart
      const balanceHistory = sortedTransactions.map(t => ({
        date: new Date(t.transactionDate).toISOString().split('T')[0],
        balance: parseFloat(t.balanceAfter),
        timestamp: new Date(t.transactionDate).toISOString(),
      }));

      res.json({
        volumeData: Array.from(volumeByDate.values()),
        balanceData: balanceHistory,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get manager analytics (portfolio management view)
  app.get("/api/analytics/manager", requireRole("manager"), async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      const allTransactions = await storage.getAllTransactions();
      
      // Only count approved transactions
      const approvedTransactions = allTransactions.filter(t => t.status === "approved");
      
      // Filter to only regular users and invitees (not admins or other managers)
      const manageableUsers = users.filter(u => u.role === "user" || u.role === "invitee");
      
      // Calculate per-user portfolio data
      const userPortfolios = manageableUsers.map(user => {
        const userTransactions = approvedTransactions.filter(t => t.userId === user.id);
        
        // Sort transactions by date descending to get the most recent balance
        const sortedTransactions = [...userTransactions].sort((a, b) => 
          new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
        );
        
        const deposits = userTransactions.filter(t => t.type === "deposit");
        const withdrawals = userTransactions.filter(t => t.type === "withdrawal");
        const trades = userTransactions.filter(t => t.type === "trade");
        
        const totalDeposits = deposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const totalWithdrawals = Math.abs(withdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));
        const currentBalance = sortedTransactions.length > 0 ? parseFloat(sortedTransactions[0].balanceAfter) : 0;
        
        return {
          user,
          currentBalance,
          totalDeposits,
          totalWithdrawals,
          totalTrades: trades.length,
          transactionCount: userTransactions.length,
        };
      });

      // Aggregate metrics
      const totalAUM = userPortfolios.reduce((sum, p) => sum + p.currentBalance, 0);
      const totalDeposits = userPortfolios.reduce((sum, p) => sum + p.totalDeposits, 0);
      const totalWithdrawals = userPortfolios.reduce((sum, p) => sum + p.totalWithdrawals, 0);
      const totalTransactions = userPortfolios.reduce((sum, p) => sum + p.transactionCount, 0);

      res.json({
        totalUsers: manageableUsers.length,
        totalAUM,
        totalDeposits,
        totalWithdrawals,
        totalTransactions,
        userPortfolios: userPortfolios.sort((a, b) => b.currentBalance - a.currentBalance),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get single user by ID (admin/manager only)
  app.get("/api/users/:userId", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      res.json({
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        status: user.status,
        tradingEnabled: user.tradingEnabled,
        referralPoints: user.referralPoints,
        createdAt: user.createdAt,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get specific user analytics (admin/manager only)
  app.get("/api/users/:userId/analytics", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      
      // Verify user exists
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const transactions = await storage.getUserTransactions(userId);
      
      // Separate approved and pending transactions
      const approvedTransactions = transactions.filter(t => t.status === "approved");
      const pendingTransactions = transactions.filter(t => t.status === "pending");
      
      // Calculate approved metrics
      const deposits = approvedTransactions.filter(t => t.type === "deposit");
      const withdrawals = approvedTransactions.filter(t => t.type === "withdrawal");
      const trades = approvedTransactions.filter(t => t.type === "trade");
      
      const totalDeposits = deposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalWithdrawals = Math.abs(withdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));
      const approvedTrades = trades.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      
      // Get current balance from most recent approved transaction
      const sortedApproved = [...approvedTransactions].sort((a, b) => 
        new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
      );
      const currentBalance = sortedApproved.length > 0 ? parseFloat(sortedApproved[0].balanceAfter) : 0;
      
      // Calculate pending metrics
      const pendingDeposits = pendingTransactions.filter(t => t.type === "deposit");
      const pendingWithdrawals = pendingTransactions.filter(t => t.type === "withdrawal");
      const pendingTrades = pendingTransactions.filter(t => t.type === "trade");
      
      const pendingDepositsAmount = pendingDeposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const pendingWithdrawalsAmount = Math.abs(pendingWithdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));
      const pendingTradesAmount = pendingTrades.reduce((sum, t) => sum + Math.abs(parseFloat(t.amount)), 0);
      
      res.json({
        portfolioCount: 1, // Simplified - using default portfolio
        totalDeposits,
        totalWithdrawals,
        currentBalance,
        balanceChangePercent: totalDeposits > 0 ? ((currentBalance - totalDeposits) / totalDeposits * 100) : 0,
        totalTransactions: approvedTransactions.length,
        pendingTransactions: pendingTransactions.length,
        approvedTrades,
        pendingDepositsCount: pendingDeposits.length,
        pendingDepositsAmount,
        pendingWithdrawalsCount: pendingWithdrawals.length,
        pendingWithdrawalsAmount,
        pendingTradesCount: pendingTrades.length,
        pendingTradesAmount,
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get specific user transactions (admin/manager only)
  app.get("/api/users/:userId/transactions", requireRole("admin", "manager"), async (req: Request, res: Response) => {
    try {
      const { userId } = req.params;
      
      // Verify user exists
      const user = await storage.getUser(userId);
      if (!user) {
        return res.status(404).json({ message: "User not found" });
      }

      const transactions = await storage.getUserTransactions(userId);
      res.json(transactions);
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  // Get admin financials data
  app.get("/api/analytics/financials", requireRole("admin"), async (req: Request, res: Response) => {
    try {
      const users = await storage.getAllUsers();
      const allTransactions = await storage.getAllTransactions();
      const appSettings = await storage.getAppSettings();
      
      // Separate approved and pending transactions
      const approvedTransactions = allTransactions.filter(t => t.status === "approved");
      const pendingTransactions = allTransactions.filter(t => t.status === "pending");
      
      // Get platform revenue rate from settings (convert from percentage to decimal)
      const platformFeeRate = appSettings ? parseFloat(appSettings.platformRevenueRate) / 100 : 0.025;
      
      // Calculate per-user financial data
      const userFinancials = users.map(user => {
        const userTransactions = approvedTransactions.filter(t => t.userId === user.id);
        
        // Sort transactions by date descending to get the most recent balance
        const sortedTransactions = [...userTransactions].sort((a, b) => 
          new Date(b.transactionDate).getTime() - new Date(a.transactionDate).getTime()
        );
        
        const deposits = userTransactions.filter(t => t.type === "deposit");
        const withdrawals = userTransactions.filter(t => t.type === "withdrawal");
        const trades = userTransactions.filter(t => t.type === "trade");
        
        const totalDeposits = deposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
        const totalWithdrawals = Math.abs(withdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));
        const currentBalance = sortedTransactions.length > 0 ? parseFloat(sortedTransactions[0].balanceAfter) : 0;
        
        // PNL = current balance - (deposits - withdrawals)
        const pnl = currentBalance - (totalDeposits - totalWithdrawals);
        
        return {
          userId: user.id,
          userName: user.name,
          userEmail: user.email,
          userRole: user.role,
          currentBalance,
          totalDeposits,
          totalWithdrawals,
          totalTrades: trades.length,
          pnl,
          transactionCount: userTransactions.length,
        };
      });

      // Platform-wide approved metrics
      const totalAUM = userFinancials.reduce((sum, u) => sum + u.currentBalance, 0);
      const totalDeposits = userFinancials.reduce((sum, u) => sum + u.totalDeposits, 0);
      const totalWithdrawals = userFinancials.reduce((sum, u) => sum + u.totalWithdrawals, 0);
      const totalPNL = userFinancials.reduce((sum, u) => sum + u.pnl, 0);
      
      // Calculate total revenue using dynamic platform fee rate
      const totalRevenue = approvedTransactions.reduce((sum, t) => 
        sum + Math.abs(parseFloat(t.amount)) * platformFeeRate, 0
      );

      // Platform-wide pending metrics
      const pendingDeposits = pendingTransactions.filter(t => t.type === "deposit");
      const pendingWithdrawals = pendingTransactions.filter(t => t.type === "withdrawal");
      const pendingTrades = pendingTransactions.filter(t => t.type === "trade");
      
      const totalPendingDeposits = pendingDeposits.reduce((sum, t) => sum + parseFloat(t.amount), 0);
      const totalPendingWithdrawals = Math.abs(pendingWithdrawals.reduce((sum, t) => sum + parseFloat(t.amount), 0));

      res.json({
        platformMetrics: {
          totalAUM,
          totalDeposits,
          totalWithdrawals,
          totalPNL,
          totalRevenue,
          totalUsers: users.length,
          activeUsers: users.filter(u => u.status === "active").length,
          totalTransactions: approvedTransactions.length,
          // Pending breakdowns
          pendingDepositsCount: pendingDeposits.length,
          pendingDepositsTotal: totalPendingDeposits,
          pendingWithdrawalsCount: pendingWithdrawals.length,
          pendingWithdrawalsTotal: totalPendingWithdrawals,
          pendingTradesCount: pendingTrades.length,
          pendingTransactionsTotal: pendingTransactions.length,
        },
        userFinancials: userFinancials.sort((a, b) => b.currentBalance - a.currentBalance),
      });
    } catch (error: any) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);

  return httpServer;
}
