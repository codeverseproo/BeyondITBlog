import { getPublicationStats } from "@/src/lib/beehiiv";

export async function GET() {
  const result = await getPublicationStats();

  if (!result.success) {
    return Response.json(
      { success: false, error: result.error },
      { status: 500 }
    );
  }

  return Response.json({
    success: true,
    stats: result.stats,
    cached: false,
  });
}
