import { db } from "./db";
import { storage } from "./storage";
import { hashPassword } from "./auth";

async function seed() {
  console.log("🌱 Seeding database...");

  try {
    // Create default admin account
    const adminEmail = "admin@vestifirm.com";
    const existingAdmin = await storage.getUserByEmail(adminEmail);

    if (!existingAdmin) {
      const admin = await storage.createUser({
        email: adminEmail,
        passwordHash: await hashPassword("admin123"),
        name: "Admin User",
        role: "admin",
        status: "active",
        referralCode: null,
      });
      console.log("✅ Created admin user:", admin.email);
    } else {
      console.log("ℹ️  Admin user already exists");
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
    console.log("\n📝 Default credentials:");
    console.log("   Email: admin@vestifirm.com");
    console.log("   Password: admin123");
    console.log("   Code: ADMIN2025");
    
    process.exit(0);
  } catch (error) {
    console.error("❌ Seeding failed:", error);
    process.exit(1);
  }
}

seed();
