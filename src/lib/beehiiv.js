"use server";

const BEEHIIV_API_KEY = process.env.BEEHIIV_API_KEY;
const BEEHIIV_PUBLICATION_ID = process.env.BEEHIIV_PUBLICATION_ID;

export async function subscribeToNewsletter(email) {
  if (!email || !email.includes("@")) {
    return { success: false, error: "Please enter a valid email address." };
  }

  if (!BEEHIIV_API_KEY || !BEEHIIV_PUBLICATION_ID) {
    return { success: false, error: "Newsletter service is not configured." };
  }

  try {
    const response = await fetch(
      `https://api.beehiiv.com/v2/publications/${BEEHIIV_PUBLICATION_ID}/subscriptions`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${BEEHIIV_API_KEY}`,
        },
        body: JSON.stringify({
          email: email.trim(),
          reactivate_existing: false,
        }),
      }
    );

    const data = await response.json();

    if (response.ok) {
      return {
        success: true,
        message: "You are in. Check your inbox for the welcome email.",
      };
    }

    if (data.errors && Array.isArray(data.errors)) {
      const msg = data.errors.map((e) => e.message).join(" ");
      return { success: false, error: msg || "Subscription failed." };
    }

    if (data.message) {
      return { success: false, error: data.message };
    }

    return { success: false, error: "Something went wrong. Please try again." };
  } catch (err) {
    return { success: false, error: "Network error. Please try again." };
  }
}

export async function getPublicationStats() {
  if (!BEEHIIV_API_KEY || !BEEHIIV_PUBLICATION_ID) {
    return { success: false, error: "Newsletter service is not configured." };
  }

  try {
    const response = await fetch(
      `https://api.beehiiv.com/v2/publications/${BEEHIIV_PUBLICATION_ID}`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${BEEHIIV_API_KEY}`,
        },
        next: { revalidate: 3600 },
      }
    );

    const data = await response.json();

    if (response.ok && data.data) {
      return {
        success: true,
        stats: {
          name: data.data.name,
          totalSubscribers: data.data.total_subscribers,
          activeSubscribers: data.data.active_subscribers,
          created_at: data.data.created_at,
        },
      };
    }

    return { success: false, error: data.message || "Failed to fetch stats." };
  } catch (err) {
    return { success: false, error: "Network error. Please try again." };
  }
}
