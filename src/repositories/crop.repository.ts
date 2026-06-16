import { prisma } from "@/src/lib/prisma/client";

export const cropRepository = {
  findManyByFarm(farmId: string) {
    return prisma.crop.findMany({
      where: { growBed: { farmId } },
      include: { cropType: true, growBed: true, logs: { orderBy: { createdAt: "desc" }, take: 1 } },
      orderBy: { createdAt: "desc" }
    });
  },

  findOwned(cropId: string, userId: string) {
    return prisma.crop.findFirst({
      where: {
        id: cropId,
        growBed: { farm: { userId } }
      },
      include: { cropType: true, growBed: true, logs: { orderBy: { createdAt: "desc" } } }
    });
  }
};
