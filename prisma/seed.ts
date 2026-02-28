import { PrismaClient } from "@prisma/client";
import * as bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const DEFAULT_CATEGORIES = [
  { name: "Sports", slug: "sports", icon: "⚽", isDefault: true },
  { name: "Politics/World Events", slug: "politics", icon: "🏛️", isDefault: true },
  { name: "Entertainment", slug: "entertainment", icon: "🎬", isDefault: true },
  { name: "Tech/Science", slug: "tech-science", icon: "🔬", isDefault: true },
  { name: "Personal Bets", slug: "personal", icon: "👤", isDefault: true },
  { name: "Crypto/Finance", slug: "crypto-finance", icon: "💰", isDefault: true },
];

const ACHIEVEMENTS = [
  { key: "hot_streak_3", name: "Hot Streak (3)", description: "3 correct predictions in a row", icon: "🔥", tier: "BRONZE" as const },
  { key: "on_fire_5", name: "On Fire (5)", description: "5 correct predictions in a row", icon: "🔥", tier: "SILVER" as const },
  { key: "unstoppable_10", name: "Unstoppable (10)", description: "10 correct predictions in a row", icon: "🚀", tier: "GOLD" as const },
  { key: "high_roller", name: "High Roller", description: "Win 500+ points from a single bet", icon: "💎", tier: "SILVER" as const },
  { key: "whale", name: "Whale", description: "Win 1,000+ points from a single bet", icon: "🐋", tier: "GOLD" as const },
  { key: "underdog", name: "Underdog", description: "Win a bet where you were the only one who picked that outcome", icon: "🐺", tier: "GOLD" as const },
  { key: "lone_wolf", name: "Lone Wolf", description: "Win 3 underdog bets total", icon: "🏔️", tier: "GOLD" as const },
  { key: "sports_guru", name: "Sports Guru", description: "Win 10+ bets in Sports category", icon: "⚽", tier: "SILVER" as const },
  { key: "political_analyst", name: "Political Analyst", description: "Win 10+ bets in Politics category", icon: "🏛️", tier: "SILVER" as const },
  { key: "tech_oracle", name: "Tech Oracle", description: "Win 10+ bets in Tech/Science category", icon: "🔬", tier: "SILVER" as const },
  { key: "renaissance_prophet", name: "Renaissance Prophet", description: "Win 5+ bets in 3+ different categories", icon: "🎭", tier: "GOLD" as const },
  { key: "perfect_month", name: "Perfect Month", description: "100% accuracy in a calendar month (min 5 bets)", icon: "✨", tier: "GOLD" as const },
  { key: "first_blood", name: "First Blood", description: "Place your very first bet", icon: "🎯", tier: "BRONZE" as const },
  { key: "prophet", name: "Prophet", description: "Reach 50 total correct predictions", icon: "🔮", tier: "GOLD" as const },
];

async function main() {
  for (const cat of DEFAULT_CATEGORIES) {
    await prisma.category.upsert({
      where: { slug: cat.slug },
      create: cat,
      update: {},
    });
  }

  for (const achievement of ACHIEVEMENTS) {
    await prisma.achievement.upsert({
      where: { key: achievement.key },
      create: achievement,
      update: {},
    });
  }

  const existingAdmin = await prisma.user.findFirst({
    where: { role: "ADMIN" },
  });

  let admin = existingAdmin;
  if (!admin) {
    const hash = await bcrypt.hash("admin123", 12);
    admin = await prisma.user.create({
      data: {
        email: "admin@prophet.local",
        passwordHash: hash,
        displayName: "Admin",
        role: "ADMIN",
        points: 1000,
      },
    });
    console.log("Created admin user: admin@prophet.local / admin123");
  }

  const cryptoCategory = await prisma.category.findUnique({ where: { slug: "crypto-finance" } });

  const existingDemoEvent = await prisma.event.findFirst({
    where: { title: "Will Bitcoin hit $100K by March 2026?" },
  });

  if (!existingDemoEvent && cryptoCategory) {
    const closesAt = new Date();
    closesAt.setDate(closesAt.getDate() + 7);

    await prisma.event.create({
      data: {
        title: "Will Bitcoin hit $100K by March 2026?",
        description: "Resolved based on CoinGecko BTC/USD price.",
        categoryId: cryptoCategory.id,
        type: "BINARY",
        status: "ACTIVE",
        resolutionCriteria:
          "Resolved YES if Bitcoin price on CoinGecko exceeds $100,000 before March 31, 2026 23:59 UTC.",
        closesAt,
        createdById: admin.id,
        options: {
          create: [
            { label: "Yes", sortOrder: 0 },
            { label: "No", sortOrder: 1 },
          ],
        },
      },
    });
    console.log("Created demo event: Will Bitcoin hit $100K by March 2026?");
  }

  console.log("Seed completed.");
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
