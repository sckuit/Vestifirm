import { db } from "./db";
import { storage } from "./storage";
import { hashPassword } from "./auth";

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Create sample users for each role type
    const sampleUsers = [
      {
        email: "admin@vestifirm.com",
        password: "admin123",
        name: "Admin User",
        role: "admin" as const,
        status: "active" as const,
      },
      {
        email: "manager@vestifirm.com",
        password: "manager123",
        name: "Manager User",
        role: "manager" as const,
        status: "active" as const,
      },
      {
        email: "user@vestifirm.com",
        password: "user123",
        name: "Regular User",
        role: "user" as const,
        status: "active" as const,
      },
      {
        email: "invitee@vestifirm.com",
        password: "invitee123",
        name: "Invitee User",
        role: "invitee" as const,
        status: "pending" as const,
      },
    ];

    for (const userData of sampleUsers) {
      const existing = await storage.getUserByEmail(userData.email);
      if (!existing) {
        const user = await storage.createUser({
          email: userData.email,
          passwordHash: await hashPassword(userData.password),
          name: userData.name,
          role: userData.role,
          status: userData.status,
          referralCode: null,
        });
        console.log(`✅ Created ${userData.role} user:`, user.email);
      } else {
        console.log(`ℹ️  ${userData.role} user already exists:`, userData.email);
      }
    }

    // Create some invitation codes
    const codes = [
      { code: "ADMIN2025", role: "admin" as const, maxUses: 5 },
      { code: "MANAGER2025", role: "manager" as const, maxUses: 10 },
      { code: "USER2025", role: "user" as const, maxUses: 50 },
      { code: "INVITEE2025", role: "invitee" as const, maxUses: 100 },
    ];

    for (const codeData of codes) {
      const existing = await storage.getInvitationCode(codeData.code);
      if (!existing) {
        await storage.createInvitationCode({
          ...codeData,
          status: "active",
          createdBy: null,
          expiresAt: null,
        });
        console.log(`✅ Created invitation code: ${codeData.code}`);
      }
    }

    // Create some sample trade symbols
    const symbols = [
      { symbol: "AAPL", name: "Apple Inc.", exchange: "NASDAQ" },
      { symbol: "GOOGL", name: "Alphabet Inc.", exchange: "NASDAQ" },
      { symbol: "MSFT", name: "Microsoft Corporation", exchange: "NASDAQ" },
      { symbol: "TSLA", name: "Tesla, Inc.", exchange: "NASDAQ" },
      { symbol: "AMZN", name: "Amazon.com, Inc.", exchange: "NASDAQ" },
    ];

    for (const symbolData of symbols) {
      const existing = await storage.getTradeSymbol(symbolData.symbol);
      if (!existing) {
        await storage.createTradeSymbol({
          ...symbolData,
          addedBy: null,
        });
        console.log(`✅ Created trade symbol: ${symbolData.symbol}`);
      }
    }

    // Initialize app settings
    const settings = await storage.getAppSettings();
    if (!settings) {
      await storage.updateAppSettings({
        appName: "Vestifirm",
        tagline: "Track Your Financial Future",
        contactEmail: "support@vestifirm.com",
        contactPhone: "+1 (555) 123-4567",
        description: "Secure, professional portfolio management for invitation holders",
        logoUrl: null,
      });
      console.log("✅ Created app settings");
    }

    console.log("✨ Seeding completed successfully!");
    console.log("\n📝 Sample user credentials:");
    console.log("\n   👑 Admin:");
    console.log("      Email: admin@vestifirm.com");
    console.log("      Password: admin123");
    console.log("\n   🔧 Manager:");
    console.log("      Email: manager@vestifirm.com");
    console.log("      Password: manager123");
    console.log("\n   👤 User:");
    console.log("      Email: user@vestifirm.com");
    console.log("      Password: user123");
    console.log("\n   📋 Invitee (pending approval):");
    console.log("      Email: invitee@vestifirm.com");
    console.log("      Password: invitee123");
    console.log("\n   🎫 Invitation Codes:");
    console.log("      ADMIN2025, MANAGER2025, USER2025, INVITEE2025");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
