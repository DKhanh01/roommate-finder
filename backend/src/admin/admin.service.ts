import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AdminService {
  constructor(private prisma: PrismaService) {}

  
  async getStats() {
    const [
      totalUsers,
      totalAdmins,
      totalRooms,
      activeRooms,
      inactiveRooms,
      rentingRooms,
      recentUsers,
      recentRooms,
    ] = await Promise.all([
      this.prisma.user.count({
        where: { role: 'USER' },
      }),
      this.prisma.user.count({
        where: { role: 'ADMIN' },
      }),
      this.prisma.room.count(),
      this.prisma.room.count({
        where: { isActive: true },
      }),
      this.prisma.room.count({
        where: { isActive: false },
      }),
      this.prisma.room.count({
        where: { isRenting: true },
      }),
      this.prisma.user.findMany({
        where: { role: 'USER' },
        select: {
          id: true,
          fullName: true,
          email: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
      this.prisma.room.findMany({
        select: {
          id: true,
          title: true,
          price: true,
          isActive: true,
          createdAt: true,
          user: {
            select: {
              fullName: true,
            },
          },
        },
        orderBy: { createdAt: 'desc' },
        take: 5,
      }),
    ]);

    return {
      totalUsers,
      totalAdmins,
      totalRooms,
      activeRooms,
      inactiveRooms,
      rentingRooms,
      recentUsers,
      recentRooms,
    };
  }


  async getUsers() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
      }, where: { role: 'USER' },
    });
  }

  async getAdmins() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        fullName: true,
        email: true,
        role: true,
      }, where: { role: 'ADMIN' },
    });
  }

async deleteUser(id: number, currentUserId: number) {
  if (id === currentUserId) {
    throw new BadRequestException('You cannot delete yourself');
  }

  const user = await this.prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    throw new NotFoundException('User not found');
  }

  return this.prisma.user.delete({
    where: { id },
  });
}


  async getRooms() {
    return this.prisma.room.findMany({
      select: {
        id: true,
        title: true,
        price: true,
        isActive: true,
        isRenting: true,
        createdAt: true,
        user: {
          select: {
            id: true,
            fullName: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }


  async toggleRoom(id: number) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) throw new NotFoundException('Room not found');

    return this.prisma.room.update({
      where: { id },
      data: { isActive: !room.isActive },
    });
  }

  async deleteRoom(id: number) {
    const room = await this.prisma.room.findUnique({
      where: { id },
    });

    if (!room) throw new NotFoundException('Room not found');

    return this.prisma.room.delete({
      where: { id },
    });
  }
}