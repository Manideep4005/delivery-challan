import { Prisma } from "@prisma/client";
import { prisma } from "../config/prisma.js";
import type { z } from "zod";
import { challanSchema } from "../validators/challan.validator.js";

type ChallanInput = z.infer<typeof challanSchema>;

const challanInclude = {
  tankers: {
    orderBy: { createdAt: "asc" as const },
    include: {
      entries: {
        orderBy: { deliveryDate: "asc" as const },
      },
    },
  },
} satisfies Prisma.DeliveryChallanInclude;

// Reusable tanker and delivery-entry creation data.
function buildTankerCreateData(data: ChallanInput) {
  return data.tankers.map((tanker) => ({
    tankerNumber: tanker.tankerNumber,
    capacityKL: new Prisma.Decimal(tanker.capacityKL),
    item: tanker.item,
    entries: {
      create: tanker.entries.map((entry) => ({
        trips: entry.trips,
        location: entry.location,
        deliveryDate: entry.deliveryDate,
        voucherNumbers: entry.voucherNumbers || null,
      })),
    },
  }));
}

export async function createChallan(data: ChallanInput) {
  return prisma.deliveryChallan.create({
    data: {
      dcNumber: data.dcNumber,
      challanDate: data.challanDate,
      customerName: data.customerName,
      customerAddress: data.customerAddress,
      gstNumber: data.gstNumber || null,
      tankers: {
        create: buildTankerCreateData(data),
      },
    },
    include: challanInclude,
  });
}

// export async function listChallans(params: {
//   search?: string;
//   fromDate?: string;
//   toDate?: string;
//   page: number;
//   limit: number;
// }) {
//   const { search, fromDate, toDate, page, limit } = params;

//   const where: Prisma.DeliveryChallanWhereInput = {};

//   if (search?.trim()) {
//     where.OR = [
//       {
//         dcNumber: {
//           contains: search.trim(),
//           mode: "insensitive",
//         },
//       },
//       {
//         customerName: {
//           contains: search.trim(),
//           mode: "insensitive",
//         },
//       },
//     ];
//   }

//   if (fromDate || toDate) {
//     where.challanDate = {};

//     if (fromDate) {
//       where.challanDate.gte = new Date(`${fromDate}T00:00:00.000Z`);
//     }

//     if (toDate) {
//       where.challanDate.lte = new Date(`${toDate}T23:59:59.999Z`);
//     }
//   }

//   const [challans, total] = await prisma.$transaction([
//     prisma.deliveryChallan.findMany({
//       where,
//       select: {
//         id: true,
//         dcNumber: true,
//         challanDate: true,
//         customerName: true,
//         customerAddress: true,
//         gstNumber: true,
//         createdAt: true,

//         tankers: {
//           select: {
//             id: true,
//             tankerNumber: true,
//             capacityKL: true,
//             entries: {
//               select: {
//                 trips: true,
//               },
//             },
//           },
//         },
//       },
//       orderBy: [{ challanDate: "desc" }, { createdAt: "desc" }],
//       skip: (page - 1) * limit,
//       take: limit,
//     }),

//     prisma.deliveryChallan.count({ where }),
//   ]);

//   return {
//     challans,
//     pagination: {
//       page,
//       limit,
//       total,
//       totalPages: Math.ceil(total / limit),
//     },
//   };
// }

export async function listChallans(params: {
  search?: string;
  fromDate?: string;
  toDate?: string;
  page: number;
  limit: number;
}) {
  const { search, fromDate, toDate, page, limit } = params;

  // Build safe, parameterized SQL filters.
  const conditions: Prisma.Sql[] = [];

  if (search?.trim()) {
    const searchTerm = `%${search.trim()}%`;

    conditions.push(
      Prisma.sql`(
        dc."dcNumber" ILIKE ${searchTerm}
        OR dc."customerName" ILIKE ${searchTerm}
      )`,
    );
  }

  if (fromDate) {
    const startDate = new Date(`${fromDate}T00:00:00.000Z`);

    conditions.push(Prisma.sql`dc."challanDate" >= ${startDate}`);
  }

  if (toDate) {
    const endDate = new Date(`${toDate}T23:59:59.999Z`);

    conditions.push(Prisma.sql`dc."challanDate" <= ${endDate}`);
  }

  const whereClause =
    conditions.length > 0
      ? Prisma.sql`WHERE ${Prisma.join(conditions, " AND ")}`
      : Prisma.empty;

  const offset = (page - 1) * limit;

  interface ChallanListRow {
    id: string;
    dcNumber: string;
    challanDate: string;
    customerName: string;
    customerAddress: string;
    gstNumber: string | null;
    createdAt: string;
    tankers: {
      id: string;
      tankerNumber: string;
      capacityKL: number;
      item: string;
      entries: {
        id: string;
        trips: number;
      }[];
    }[];
  }

  interface ListQueryResult {
    challans: ChallanListRow[];
    total: number;
  }

  const startedAt = performance.now();

  const rows = await prisma.$queryRaw<Array<{ result: ListQueryResult }>>`
    WITH filtered_challans AS (
      SELECT
        dc."id",
        dc."dcNumber",
        dc."challanDate",
        dc."customerName",
        dc."customerAddress",
        dc."gstNumber",
        dc."createdAt"
      FROM "DeliveryChallan" dc
      ${whereClause}
    ),

    paginated_challans AS (
      SELECT *
      FROM filtered_challans
      ORDER BY "challanDate" DESC, "createdAt" DESC
      LIMIT ${limit}
      OFFSET ${offset}
    ),

    pagination_total AS (
      SELECT COUNT(*)::int AS total
      FROM filtered_challans
    )

    SELECT json_build_object(
      'challans',
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', pc."id",
              'dcNumber', pc."dcNumber",
              'challanDate', pc."challanDate",
              'customerName', pc."customerName",
              'customerAddress', pc."customerAddress",
              'gstNumber', pc."gstNumber",
              'createdAt', pc."createdAt",

              'tankers',
              COALESCE(
                (
                  SELECT json_agg(
                    json_build_object(
                      'id', t."id",
                      'tankerNumber', t."tankerNumber",
                      'capacityKL', t."capacityKL",
                      'item', t."item",

                      'entries',
                      COALESCE(
                        (
                          SELECT json_agg(
                            json_build_object(
                              'id', de."id",
                              'trips', de."trips"
                            )
                            ORDER BY de."createdAt" ASC
                          )
                          FROM "DeliveryEntry" de
                          WHERE de."tankerId" = t."id"
                        ),
                        '[]'::json
                      )
                    )
                    ORDER BY t."createdAt" ASC
                  )
                  FROM "Tanker" t
                  WHERE t."challanId" = pc."id"
                ),
                '[]'::json
              )
            )
            ORDER BY pc."challanDate" DESC, pc."createdAt" DESC
          )
          FROM paginated_challans pc
        ),
        '[]'::json
      ),

      'total',
      (SELECT total FROM pagination_total)

    ) AS result
  `;

  const duration = performance.now() - startedAt;

  const result = rows[0]?.result;

  const challans = result?.challans ?? [];
  const total = Number(result?.total ?? 0);

  console.log(
    `[DB] listChallans | ${duration.toFixed(2)} ms | ${challans.length} records`,
  );

  return {
    challans,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
}

export async function getChallanById(id: string) {
  const rows = await prisma.$queryRaw<Array<{ result: unknown }>>`
    SELECT
      json_build_object(
        'id', dc."id",
        'dcNumber', dc."dcNumber",
        'challanDate', dc."challanDate",
        'customerName', dc."customerName",
        'customerAddress', dc."customerAddress",
        'gstNumber', dc."gstNumber",
        'createdAt', dc."createdAt",
        'updatedAt', dc."updatedAt",

        'tankers',
        COALESCE(
          (
            SELECT json_agg(
              json_build_object(
                'id', t."id",
                'challanId', t."challanId",
                'tankerNumber', t."tankerNumber",
                'capacityKL', t."capacityKL",
                'item', t."item",
                'createdAt', t."createdAt",
                'updatedAt', t."updatedAt",

                'entries',
                COALESCE(
                  (
                    SELECT json_agg(
                      json_build_object(
                        'id', de."id",
                        'tankerId', de."tankerId",
                        'trips', de."trips",
                        'location', de."location",
                        'deliveryDate', de."deliveryDate",
                        'voucherNumbers', de."voucherNumbers",
                        'createdAt', de."createdAt",
                        'updatedAt', de."updatedAt"
                      )
                      ORDER BY de."deliveryDate" ASC
                    )
                    FROM "DeliveryEntry" de
                    WHERE de."tankerId" = t."id"
                  ),
                  '[]'::json
                )
              )
              ORDER BY t."createdAt" ASC
            )
            FROM "Tanker" t
            WHERE t."challanId" = dc."id"
          ),
          '[]'::json
        )
      ) AS result

    FROM "DeliveryChallan" dc
    WHERE dc."id" = ${id}
    LIMIT 1
  `;

  if (rows.length === 0) {
    return null;
  }

  return rows[0].result;
}

export async function updateChallan(id: string, data: ChallanInput) {
  try {
    return await prisma.deliveryChallan.update({
      where: { id },

      data: {
        dcNumber: data.dcNumber,
        challanDate: data.challanDate,
        customerName: data.customerName,
        customerAddress: data.customerAddress,
        gstNumber: data.gstNumber || null,

        // Replace all existing tankers and their delivery entries.
        // This is a nested Prisma write and is atomic.
        tankers: {
          deleteMany: {},
          create: buildTankerCreateData(data),
        },
      },

      include: challanInclude,
    });
  } catch (error) {
    // Return null when the challan does not exist.
    if (
      error instanceof Prisma.PrismaClientKnownRequestError &&
      error.code === "P2025"
    ) {
      return null;
    }

    throw error;
  }
}

export async function duplicateChallan(id: string, dcNumber?: string) {
  const source = await prisma.deliveryChallan.findUnique({
    where: { id },
    include: challanInclude,
  });

  if (!source) return null;

  const duplicateNumber = dcNumber?.trim() || `COPY-${source.dcNumber}`;

  return prisma.deliveryChallan.create({
    data: {
      dcNumber: duplicateNumber,
      challanDate: new Date(),
      customerName: source.customerName,
      customerAddress: source.customerAddress,
      gstNumber: source.gstNumber,

      tankers: {
        create: source.tankers.map((tanker) => ({
          tankerNumber: tanker.tankerNumber,
          capacityKL: tanker.capacityKL,
          item: tanker.item,

          entries: {
            create: tanker.entries.map((entry) => ({
              trips: entry.trips,
              location: entry.location,
              deliveryDate: entry.deliveryDate,
              voucherNumbers: entry.voucherNumbers,
            })),
          },
        })),
      },
    },

    include: challanInclude,
  });
}

export async function deleteChallan(id: string) {
  const result = await prisma.deliveryChallan.deleteMany({
    where: { id },
  });

  return result.count > 0;
}
