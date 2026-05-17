export async function POST(request) {
  try {
    const body = await request.json();
    const { email, utm_source, utm_medium, referring_site } = body;

    if (!email || !email.includes("@")) {
      return Response.json(
        { success: false, error: "Valid email is required" },
        { status: 400 }
      );
    }

    const apiKey = process.env.BEEHIIV_API_KEY;
    const publicationId = process.env.BEEHIIV_PUBLICATION_ID;

    if (!apiKey || !publicationId) {
      return Response.json(
        { success: false, error: "Newsletter service not configured" },
        { status: 500 }
      );
    }

    const beehiivRes = await fetch(
      `https://api.beehiiv.com/v2/publications/${publicationId}/subscriptions`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${apiKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          utm_source: utm_source || "beyondit.blog",
          utm_medium: utm_medium || "website",
          referring_site: referring_site || "beyondit.blog",
          reactivate_existing: false,
        }),
      }
    );

    const data = await beehiivRes.json().catch(() => ({}));

    if (!beehiivRes.ok) {
      // Handle already subscribed gracefully
      if (data.errors?.some?.(e => e.message?.toLowerCase().includes("already subscribed"))) {
        return Response.json(
          { success: true, message: "You are already subscribed!", alreadySubscribed: true },
          { status: 200 }
        );
      }

      return Response.json(
        { success: false, error: data.message || data.errors?.[0]?.message || "Subscription failed" },
        { status: beehiivRes.status }
      );
    }

    return Response.json(
      { success: true, message: "Successfully subscribed to The Signal!", data },
      { status: 200 }
    );
  } catch (err) {
    return Response.json(
      { success: false, error: "Internal server error" },
      { status: 500 }
    );
  }
}
