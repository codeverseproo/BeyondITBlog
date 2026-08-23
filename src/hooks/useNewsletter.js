"use client";
import { useState, useCallback } from "react";

export function useNewsletter() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState("idle"); // idle | loading | success | error
  const [message, setMessage] = useState("");

  const subscribe = useCallback(
    async (e, { utm_source, utm_medium, referring_site } = {}) => {
      if (e) e.preventDefault();

      if (!email || !email.includes("@")) {
        setStatus("error");
        setMessage("Please enter a valid email address.");
        return;
      }

      setStatus("loading");
      setMessage("");

      try {
        const res = await fetch("/api/newsletter", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            email,
            utm_source: utm_source || "beyondit.blog",
            utm_medium: utm_medium || "website",
            referring_site: referring_site || "beyondit.blog",
          }),
        });

        const data = await res.json();

        if (data.success) {
          setStatus("success");
          setMessage(data.message || "You are subscribed!");
          setEmail("");
        } else {
          setStatus("error");
          setMessage(data.error || "Something went wrong. Please try again.");
        }
      } catch {
        setStatus("error");
        setMessage("Network error. Please try again.");
      }
    },
    [email]
  );

  const reset = useCallback(() => {
    setStatus("idle");
    setMessage("");
  }, []);

  return { email, setEmail, status, message, subscribe, reset };
}
