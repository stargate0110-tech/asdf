import { prisma } from "@/src/lib/prisma/client";

export const farmRepository = {
  findManyByUser(userId: string) {
    return prisma.farm.findMany({
      where: { userId },
      include: {
        tanks: true,
        growBeds: true,
        devices: true
      },
      orderBy: { createdAt: "desc" }
    });
  },

  findOwned(id: string, userId: string) {
    return prisma.farm.findFirst({
      where: { id, userId },
      include: {
        tanks: true,
        growBeds: true,
        devices: true
      }
    });
  },

  create(userId: string, data: { name: string; location?: string }) {
    return prisma.farm.create({
      data: {
        userId,
        name: data.name,
        location: data.location
      }
    });
  },

  update(id: string, userId: string, data: { name?: string; location?: string }) {
    return prisma.farm.update({
      where: { id },
      data: {
        name: data.name,
        location: data.location
      }
    });
  },

  delete(id: string) {
    return prisma.farm.delete({ where: { id } });
  }
};
