import { getPublicationStats } from "@/src/lib/beehiiv";

export const revalidate = 3600;

export async function GET() {
  const result = await getPublicationStats();

  if (!result.success) {
    return Response.json(
      { success: false, error: result.error },
      {
        status: 500,
        headers: {
          "Cache-Control": "no-store",
        },
      }
    );
  }

  return Response.json(
    {
      success: true,
      stats: result.stats,
      cached: true,
    },
    {
      headers: {
        "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400",
      },
    }
  );
}
