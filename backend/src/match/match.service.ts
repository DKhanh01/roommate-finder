import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class MatchService {
  constructor(private prisma: PrismaService) {}

  async recommend(userId: number) {
    const me = await this.prisma.user.findUnique({
      where: { id: userId },
      include: {
        userInfo: true,
      },
    });

    const info = me?.userInfo;

    if (info?.latitude == null || info?.longitude == null) {
      throw new Error('User chưa có location');
    }

    const maxScore =
      25 +
      (info.budget != null ? 20 : 0) +
      (info.smoke != null ? 10 : 0) +
      (info.pet != null ? 5 : 0) +
      (info.sleepLate != null ? 5 : 0);

    const result = await this.prisma.$queryRaw`
      SELECT
        id,
        "fullName",
        age,
        gender,
        ROUND(match_percent)::INTEGER AS "matchPercent",
        CASE
          WHEN match_percent < 40 THEN 'Low compatibility'
          WHEN match_percent < 70 THEN 'Good match'
          ELSE 'Highly compatible'
        END AS "matchLevel"
      FROM (
        SELECT
          u.id,
          u."fullName",
          ui.age,
          ui.gender,
          (
            (
              CASE WHEN ui.location = ${info.location} THEN 25 ELSE 0 END +
              CASE
                WHEN ${info.budget}::numeric IS NOT NULL AND ui.budget IS NOT NULL
                  AND ABS(ui.budget - ${info.budget}::numeric) < 1000000
                THEN 20 ELSE 0
              END +
              CASE
                WHEN ${info.smoke}::boolean IS NOT NULL
                  AND ui.smoke = ${info.smoke}::boolean
                THEN 10 ELSE 0
              END +
              CASE
                WHEN ${info.pet}::boolean IS NOT NULL
                  AND ui.pet = ${info.pet}::boolean
                THEN 5 ELSE 0
              END +
              CASE
                WHEN ${info.sleepLate}::boolean IS NOT NULL
                  AND ui."sleepLate" = ${info.sleepLate}::boolean
                THEN 5 ELSE 0
              END
            ) / ${maxScore}.0
          ) * 100 AS match_percent,

          (
            6371 * acos(
              LEAST(1.0, GREATEST(-1.0,
                cos(radians(${info.latitude})) *
                cos(radians(ui.latitude)) *
                cos(radians(ui.longitude) - radians(${info.longitude})) +
                sin(radians(${info.latitude})) *
                sin(radians(ui.latitude))
              ))
            )
          ) AS distance

        FROM "User" u
        INNER JOIN "UserInfo" ui ON ui."userId" = u.id
        WHERE u.id != ${userId}
          AND u.role = 'USER'
          AND ui.latitude IS NOT NULL
          AND ui.longitude IS NOT NULL
      ) result
      WHERE distance < 3
      ORDER BY match_percent DESC, distance ASC, id ASC
      LIMIT 20
    `;

    console.log(result);

    return result;
  }
}