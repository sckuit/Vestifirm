import { db } from "./db";
import { 
  type User, 
  type InsertUser, 
  type InvitationCode,
  type InsertInvitationCode,
  type Portfolio,
  type InsertPortfolio,
  type Transaction,
  type InsertTransaction,
  type TradeSymbol,
  type InsertTradeSymbol,
  type Referral,
  type InsertReferral,
  type AppSettings,
  type InsertAppSettings,
  users,
  invitationCodes,
  portfolios,
  transactions,
  tradeSymbols,
  referrals,
  appSettings,
} from "@shared/schema";
import { eq, and, desc } from "drizzle-orm";

export interface IStorage {
  // User operations
  getUser(id: string): Promise<User | undefined>;
  getUserByEmail(email: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined>;
  deleteUser(id: string): Promise<boolean>;
  getAllUsers(): Promise<User[]>;
  updateUserStatus(id: string, status: "active" | "pending" | "rejected"): Promise<User | undefined>;
  
  // Invitation code operations
  getInvitationCode(code: string): Promise<InvitationCode | undefined>;
  getInvitationCodeById(id: string): Promise<InvitationCode | undefined>;
  createInvitationCode(invCode: InsertInvitationCode): Promise<InvitationCode>;
  getAllInvitationCodes(): Promise<InvitationCode[]>;
  getInvitationCodesByCreator(creatorId: string): Promise<InvitationCode[]>;
  updateInvitationCode(id: string, updates: Partial<InsertInvitationCode>): Promise<InvitationCode | undefined>;
  deleteInvitationCode(id: string): Promise<boolean>;
  incrementCodeUsage(code: string): Promise<InvitationCode | undefined>;
  
  // Portfolio operations
  getPortfolio(id: string): Promise<Portfolio | undefined>;
  getUserPortfolios(userId: string): Promise<Portfolio[]>;
  createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio>;
  
  // Transaction operations
  getTransaction(id: string): Promise<Transaction | undefined>;
  getUserTransactions(userId: string): Promise<Transaction[]>;
  createTransaction(transaction: InsertTransaction): Promise<Transaction>;
  getAllTransactions(): Promise<Transaction[]>;
  updateTransactionStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<Transaction | undefined>;
  
  // Trade symbol operations
  getTradeSymbol(symbol: string): Promise<TradeSymbol | undefined>;
  getAllTradeSymbols(): Promise<TradeSymbol[]>;
  createTradeSymbol(tradeSymbol: InsertTradeSymbol): Promise<TradeSymbol>;
  deleteTradeSymbol(id: string): Promise<boolean>;
  
  // Referral operations
  getUserReferrals(userId: string): Promise<Referral[]>;
  createReferral(referral: InsertReferral): Promise<Referral>;
  updateReferralStatus(id: string, status: "pending" | "converted" | "rejected", pointsAwarded?: number): Promise<Referral | undefined>;
  
  // App settings operations
  getAppSettings(): Promise<AppSettings | undefined>;
  updateAppSettings(settings: Partial<InsertAppSettings>): Promise<AppSettings>;
}

export class DbStorage implements IStorage {
  // User operations
  async getUser(id: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.id, id)).limit(1);
    return result[0];
  }

  async getUserByEmail(email: string): Promise<User | undefined> {
    const result = await db.select().from(users).where(eq(users.email, email)).limit(1);
    return result[0];
  }

  async createUser(user: InsertUser): Promise<User> {
    const result = await db.insert(users).values(user).returning();
    return result[0];
  }

  async updateUser(id: string, updates: Partial<InsertUser>): Promise<User | undefined> {
    const result = await db.update(users).set(updates).where(eq(users.id, id)).returning();
    return result[0];
  }

  async getAllUsers(): Promise<User[]> {
    return await db.select().from(users);
  }

  async updateUserStatus(id: string, status: "active" | "pending" | "rejected"): Promise<User | undefined> {
    const result = await db.update(users).set({ status }).where(eq(users.id, id)).returning();
    return result[0];
  }

  async deleteUser(id: string): Promise<boolean> {
    const result = await db.delete(users).where(eq(users.id, id)).returning();
    return result.length > 0;
  }

  // Invitation code operations
  async getInvitationCode(code: string): Promise<InvitationCode | undefined> {
    const result = await db.select().from(invitationCodes).where(eq(invitationCodes.code, code)).limit(1);
    return result[0];
  }

  async createInvitationCode(invCode: InsertInvitationCode): Promise<InvitationCode> {
    const result = await db.insert(invitationCodes).values(invCode).returning();
    return result[0];
  }

  async getAllInvitationCodes(): Promise<InvitationCode[]> {
    return await db.select().from(invitationCodes).orderBy(desc(invitationCodes.createdAt));
  }

  async incrementCodeUsage(code: string): Promise<InvitationCode | undefined> {
    const invCode = await this.getInvitationCode(code);
    if (!invCode) return undefined;
    
    const newUses = invCode.currentUses + 1;
    const newStatus = newUses >= invCode.maxUses ? "depleted" : invCode.status;
    
    const result = await db.update(invitationCodes)
      .set({ currentUses: newUses, status: newStatus })
      .where(eq(invitationCodes.code, code))
      .returning();
    return result[0];
  }

  async getInvitationCodeById(id: string): Promise<InvitationCode | undefined> {
    const result = await db.select().from(invitationCodes).where(eq(invitationCodes.id, id)).limit(1);
    return result[0];
  }

  async updateInvitationCode(id: string, updates: Partial<InsertInvitationCode>): Promise<InvitationCode | undefined> {
    const result = await db.update(invitationCodes).set(updates).where(eq(invitationCodes.id, id)).returning();
    return result[0];
  }

  async deleteInvitationCode(id: string): Promise<boolean> {
    const result = await db.delete(invitationCodes).where(eq(invitationCodes.id, id)).returning();
    return result.length > 0;
  }

  async getInvitationCodesByCreator(creatorId: string): Promise<InvitationCode[]> {
    return await db.select().from(invitationCodes)
      .where(eq(invitationCodes.createdBy, creatorId))
      .orderBy(desc(invitationCodes.createdAt));
  }

  // Portfolio operations
  async getPortfolio(id: string): Promise<Portfolio | undefined> {
    const result = await db.select().from(portfolios).where(eq(portfolios.id, id)).limit(1);
    return result[0];
  }

  async getUserPortfolios(userId: string): Promise<Portfolio[]> {
    return await db.select().from(portfolios).where(eq(portfolios.userId, userId));
  }

  async createPortfolio(portfolio: InsertPortfolio): Promise<Portfolio> {
    const result = await db.insert(portfolios).values(portfolio).returning();
    return result[0];
  }

  // Transaction operations
  async getTransaction(id: string): Promise<Transaction | undefined> {
    const result = await db.select().from(transactions).where(eq(transactions.id, id)).limit(1);
    return result[0];
  }

  async getUserTransactions(userId: string): Promise<Transaction[]> {
    return await db.select().from(transactions)
      .where(eq(transactions.userId, userId))
      .orderBy(desc(transactions.transactionDate));
  }

  async createTransaction(transaction: InsertTransaction): Promise<Transaction> {
    const result = await db.insert(transactions).values(transaction).returning();
    return result[0];
  }

  async getAllTransactions(): Promise<Transaction[]> {
    return await db.select().from(transactions).orderBy(desc(transactions.transactionDate));
  }

  async updateTransactionStatus(id: string, status: "pending" | "approved" | "rejected"): Promise<Transaction | undefined> {
    const result = await db.update(transactions).set({ status }).where(eq(transactions.id, id)).returning();
    return result[0];
  }

  // Trade symbol operations
  async getTradeSymbol(symbol: string): Promise<TradeSymbol | undefined> {
    const result = await db.select().from(tradeSymbols).where(eq(tradeSymbols.symbol, symbol)).limit(1);
    return result[0];
  }

  async getAllTradeSymbols(): Promise<TradeSymbol[]> {
    return await db.select().from(tradeSymbols).orderBy(tradeSymbols.symbol);
  }

  async createTradeSymbol(tradeSymbol: InsertTradeSymbol): Promise<TradeSymbol> {
    const result = await db.insert(tradeSymbols).values(tradeSymbol).returning();
    return result[0];
  }

  async deleteTradeSymbol(id: string): Promise<boolean> {
    const result = await db.delete(tradeSymbols).where(eq(tradeSymbols.id, id)).returning();
    return result.length > 0;
  }

  // Referral operations
  async getUserReferrals(userId: string): Promise<Referral[]> {
    return await db.select().from(referrals)
      .where(eq(referrals.referrerUserId, userId))
      .orderBy(desc(referrals.createdAt));
  }

  async createReferral(referral: InsertReferral): Promise<Referral> {
    const result = await db.insert(referrals).values(referral).returning();
    return result[0];
  }

  async updateReferralStatus(
    id: string, 
    status: "pending" | "converted" | "rejected", 
    pointsAwarded?: number
  ): Promise<Referral | undefined> {
    const updates: any = { status };
    if (status === "converted") {
      updates.convertedAt = new Date();
      if (pointsAwarded !== undefined) {
        updates.pointsAwarded = pointsAwarded;
      }
    }
    const result = await db.update(referrals).set(updates).where(eq(referrals.id, id)).returning();
    return result[0];
  }

  // App settings operations
  async getAppSettings(): Promise<AppSettings | undefined> {
    const result = await db.select().from(appSettings).limit(1);
    return result[0];
  }

  async updateAppSettings(settings: Partial<InsertAppSettings>): Promise<AppSettings> {
    const existing = await this.getAppSettings();
    
    if (existing) {
      const result = await db.update(appSettings)
        .set({ ...settings, updatedAt: new Date() })
        .where(eq(appSettings.id, existing.id))
        .returning();
      return result[0];
    } else {
      // Create initial settings if none exist
      const result = await db.insert(appSettings).values(settings).returning();
      return result[0];
    }
  }
}

export const storage = new DbStorage();
