import { prisma } from "@/src/lib/prisma/client";

export const controlRepository = {
  findRulesByFarm(farmId: string) {
    return prisma.controlRule.findMany({
      where: { farmId },
      include: { controlDevice: true },
      orderBy: { createdAt: "desc" }
    });
  },

  findLogsByFarm(farmId: string) {
    return prisma.controlLog.findMany({
      where: { controlDevice: { device: { farmId } } },
      include: { controlDevice: true, controlRule: true },
      orderBy: { executedAt: "desc" },
      take: 200
    });
  }
};
