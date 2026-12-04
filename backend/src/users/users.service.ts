import { BadRequestException, Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UserService {
  constructor(private prisma: PrismaService) {}

  async getMyProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        fullName: true,
        userInfo: {
          select: {
            avatarUrl: true,
            phone: true,
            age: true,
            gender: true,
            budget: true,
            location: true,
            latitude: true,
            longitude: true,
            bio: true,
            smoke: true,
            pet: true,
            sleepLate: true,
            isVisible: true,
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return {
      email: user.email,
      fullName: user.fullName,
      ...user.userInfo,
    };
  }

  async updateProfile(userId: number, dto: any) {
    if (!userId) {
      throw new BadRequestException('Invalid user');
    }

    const {
      fullName,
      avatarUrl,
      phone,
      age,
      gender,
      budget,
      location,
      latitude,
      longitude,
      bio,
      smoke,
      pet,
      sleepLate,
      isVisible,
    } = dto;

    if (
      age !== undefined &&
      age !== null &&
      (!Number.isInteger(age) || age < 16 || age > 100)
    ) {
      throw new BadRequestException('Age must be an integer between 16 and 100');
    }

    if (
      phone !== undefined &&
      phone !== null &&
      (typeof phone !== 'string' || !/^\+?[0-9()\-\s]*$/.test(phone))
    ) {
      throw new BadRequestException('Phone number can only contain digits and phone formatting characters');
    }

    const userInfoData = {
      avatarUrl,
      phone,
      age,
      gender,
      budget,
      location,
      latitude,
      longitude,
      bio,
      smoke,
      pet,
      sleepLate,
      ...(isVisible !== undefined && { isVisible }),
    };

    const result = await this.prisma.user.update({
      where: { id: userId },
      data: {
        ...(fullName !== undefined && { fullName }),
        userInfo: {
          upsert: {
            create: userInfoData,
            update: userInfoData,
          },
        },
      },
      select: {
        fullName: true,
        userInfo: {
          select: {
            avatarUrl: true,
            phone: true,
            age: true,
            gender: true,
            budget: true,
            location: true,
            latitude: true,
            longitude: true,
            bio: true,
            smoke: true,
            pet: true,
            sleepLate: true,
            isVisible: true,
          },
        },
      },
    });

    return {
      fullName: result.fullName,
      ...result.userInfo,
    };
  }

  async getOneUser(userId: number) {
    if (!userId) {
      throw new BadRequestException('Invalid user');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        email: true,
        fullName: true,
        userInfo: {
          select: {
            avatarUrl: true,
            phone: true,
            age: true,
            gender: true,
            budget: true,
            location: true,
            latitude: true,
            longitude: true,
            bio: true,
            smoke: true,
            pet: true,
            sleepLate: true,
            isVisible: true,
          },
        },
      },
    });

    if (!user) {
      throw new BadRequestException('User not found');
    }

    return {
      email: user.email,
      fullName: user.fullName,
      ...user.userInfo,
    };
  }
}