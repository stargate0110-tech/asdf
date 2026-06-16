import { PrismaClient } from "@prisma/client";
import { hash } from "bcryptjs";

const prisma = new PrismaClient();

async function main() {
  await prisma.cropType.upsert({
    where: { name: "상추" },
    update: {},
    create: {
      name: "상추",
      optimalPhMin: 5.8,
      optimalPhMax: 6.5,
      optimalEcMin: 0.8,
      optimalEcMax: 1.6,
      optimalTempMin: 18,
      optimalTempMax: 24,
      growthDays: 35,
      description: "초보자에게 적합한 잎채소입니다."
    }
  });

  const admin = await prisma.user.upsert({
    where: { email: "admin@aquagrow.local" },
    update: {},
    create: {
      email: "admin@aquagrow.local",
      name: "AquaGrow Admin",
      passwordHash: await hash("ChangeMe123!", 12),
      role: "ADMIN"
    }
  });

  await prisma.farm.upsert({
    where: { id: "demo_farm" },
    update: {},
    create: {
      id: "demo_farm",
      name: "Demo Aquaponics Farm",
      location: "Seoul",
      userId: admin.id
    }
  });
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
