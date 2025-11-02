import { sql } from "drizzle-orm";
import { pgTable, text, varchar, integer, decimal, timestamp, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const users = pgTable("users", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  name: text("name").notNull(),
  role: text("role").notNull().$type<"admin" | "manager" | "user" | "invitee">(),
  referralCode: text("referral_code"),
  referralPoints: integer("referral_points").default(0).notNull(),
  status: text("status").default("active").notNull().$type<"active" | "pending" | "rejected">(),
  tradingEnabled: boolean("trading_enabled").default(false).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  referralPoints: true,
  createdAt: true,
});

export type InsertUser = z.infer<typeof insertUserSchema>;
export type User = typeof users.$inferSelect;

export const invitationCodes = pgTable("invitation_codes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  code: text("code").notNull().unique(),
  role: text("role").notNull().$type<"admin" | "manager" | "user" | "invitee">(),
  maxUses: integer("max_uses").default(1).notNull(),
  currentUses: integer("current_uses").default(0).notNull(),
  usesLeft: integer("uses_left"),
  status: text("status").default("active").notNull().$type<"active" | "expired" | "depleted">(),
  createdBy: varchar("created_by").references(() => users.id),
  expiresAt: timestamp("expires_at"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertInvitationCodeSchema = createInsertSchema(invitationCodes).omit({
  id: true,
  currentUses: true,
  createdAt: true,
});

export type InsertInvitationCode = z.infer<typeof insertInvitationCodeSchema>;
export type InvitationCode = typeof invitationCodes.$inferSelect;

export const portfolios = pgTable("portfolios", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  name: text("name").notNull(),
  totalValue: decimal("total_value", { precision: 15, scale: 2 }).default("0").notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertPortfolioSchema = createInsertSchema(portfolios).omit({
  id: true,
  totalValue: true,
  createdAt: true,
});

export type InsertPortfolio = z.infer<typeof insertPortfolioSchema>;
export type Portfolio = typeof portfolios.$inferSelect;

export const transactions = pgTable("transactions", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  userId: varchar("user_id").notNull().references(() => users.id),
  portfolioId: varchar("portfolio_id").references(() => portfolios.id),
  type: text("type").notNull().$type<"deposit" | "withdrawal" | "trade">(),
  amount: decimal("amount", { precision: 15, scale: 2 }).notNull(),
  symbol: text("symbol"),
  balanceAfter: decimal("balance_after", { precision: 15, scale: 2 }).notNull(),
  description: text("description"),
  status: text("status").default("pending").notNull().$type<"pending" | "approved" | "rejected">(),
  createdBy: varchar("created_by").references(() => users.id),
  // Trade-specific fields
  quantity: decimal("quantity", { precision: 15, scale: 4 }),
  pricePerShare: decimal("price_per_share", { precision: 15, scale: 2 }),
  direction: text("direction").$type<"buy" | "sell">(),
  fundingSource: text("funding_source").$type<"existing_balance" | "new_deposit">(),
  transactionDate: timestamp("transaction_date").defaultNow().notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTransactionSchema = createInsertSchema(transactions).omit({
  id: true,
  createdAt: true,
});

export type InsertTransaction = z.infer<typeof insertTransactionSchema>;
export type Transaction = typeof transactions.$inferSelect;

export const tradeSymbols = pgTable("trade_symbols", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  symbol: text("symbol").notNull().unique(),
  name: text("name").notNull(),
  exchange: text("exchange").default("NASDAQ").notNull(),
  addedBy: varchar("added_by").references(() => users.id),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const insertTradeSymbolSchema = createInsertSchema(tradeSymbols).omit({
  id: true,
  createdAt: true,
});

export type InsertTradeSymbol = z.infer<typeof insertTradeSymbolSchema>;
export type TradeSymbol = typeof tradeSymbols.$inferSelect;

export const referrals = pgTable("referrals", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  referrerUserId: varchar("referrer_user_id").notNull().references(() => users.id),
  refereeEmail: text("referee_email").notNull(),
  codeUsed: text("code_used").notNull(),
  status: text("status").default("pending").notNull().$type<"pending" | "converted" | "rejected">(),
  pointsAwarded: integer("points_awarded").default(0).notNull(),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  convertedAt: timestamp("converted_at"),
});

export const insertReferralSchema = createInsertSchema(referrals).omit({
  id: true,
  pointsAwarded: true,
  createdAt: true,
  convertedAt: true,
});

export type InsertReferral = z.infer<typeof insertReferralSchema>;
export type Referral = typeof referrals.$inferSelect;

export const appSettings = pgTable("app_settings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  appName: text("app_name").default("Vestifirm").notNull(),
  tagline: text("tagline").default("Track Your Financial Future").notNull(),
  contactEmail: text("contact_email"),
  contactPhone: text("contact_phone"),
  description: text("description"),
  logoUrl: text("logo_url"),
  platformRevenueRate: decimal("platform_revenue_rate", { precision: 5, scale: 2 }).default("2.5").notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertAppSettingsSchema = createInsertSchema(appSettings).omit({
  id: true,
  updatedAt: true,
});

export type InsertAppSettings = z.infer<typeof insertAppSettingsSchema>;
export type AppSettings = typeof appSettings.$inferSelect;
