import { prisma } from "../config/prisma.js";

export interface DashboardSummary {
  totals: {
    challans: number;
    tankers: number;
    trips: number;
    quantity: number;
  };
  recentChallans: {
    id: string;
    dcNumber: string;
    challanDate: string;
    customerName: string;
    trips: number;
    quantity: number;
  }[];
}

interface DashboardQueryResult {
  result: DashboardSummary;
}

export async function getDashboardSummary(): Promise<DashboardSummary> {
  const rows = await prisma.$queryRaw<DashboardQueryResult[]>`
    WITH challan_totals AS (
      SELECT
        dc."id",
        dc."dcNumber",
        dc."challanDate",
        dc."customerName",

        COUNT(DISTINCT t."id")::int AS tanker_count,

        COALESCE(
          SUM(de."trips"),
          0
        )::int AS total_trips,

        COALESCE(
          SUM(de."trips" * t."capacityKL"),
          0
        ) AS total_quantity

      FROM "DeliveryChallan" dc

      LEFT JOIN "Tanker" t
        ON t."challanId" = dc."id"

      LEFT JOIN "DeliveryEntry" de
        ON de."tankerId" = t."id"

      GROUP BY
        dc."id",
        dc."dcNumber",
        dc."challanDate",
        dc."customerName"
    ),

    dashboard_totals AS (
      SELECT
        COUNT(*)::int AS challans,

        COALESCE(
          SUM(tanker_count),
          0
        )::int AS tankers,

        COALESCE(
          SUM(total_trips),
          0
        )::int AS trips,

        COALESCE(
          SUM(total_quantity),
          0
        ) AS quantity

      FROM challan_totals
    ),

    recent_challans AS (
      SELECT
        id,
        "dcNumber",
        "challanDate",
        "customerName",
        total_trips,
        total_quantity

      FROM challan_totals

      ORDER BY
        "challanDate" DESC,
        id DESC

      LIMIT 6
    )

    SELECT json_build_object(
      'totals',
      json_build_object(
        'challans', dashboard_totals.challans,
        'tankers', dashboard_totals.tankers,
        'trips', dashboard_totals.trips,
        'quantity', dashboard_totals.quantity
      ),

      'recentChallans',
      COALESCE(
        (
          SELECT json_agg(
            json_build_object(
              'id', recent.id,
              'dcNumber', recent."dcNumber",
              'challanDate', recent."challanDate",
              'customerName', recent."customerName",
              'trips', recent.total_trips,
              'quantity', recent.total_quantity
            )
            ORDER BY
              recent."challanDate" DESC,
              recent.id DESC
          )
          FROM recent_challans recent
        ),
        '[]'::json
      )
    ) AS result

    FROM dashboard_totals
  `;

  if (!rows.length || !rows[0].result) {
    return {
      totals: {
        challans: 0,
        tankers: 0,
        trips: 0,
        quantity: 0,
      },
      recentChallans: [],
    };
  }

  const result = rows[0].result;

  return {
    totals: {
      challans: Number(result.totals.challans) || 0,
      tankers: Number(result.totals.tankers) || 0,
      trips: Number(result.totals.trips) || 0,
      quantity: Number(result.totals.quantity) || 0,
    },
    recentChallans: result.recentChallans.map((challan) => ({
      ...challan,
      trips: Number(challan.trips) || 0,
      quantity: Number(challan.quantity) || 0,
      challanDate: new Date(challan.challanDate).toISOString(),
    })),
  };
}
