"use client";

import { useEffect } from "react";

export const ATTRIBUTION_KEY = "sf_attribution";

export default function AttributionCapture() {
  useEffect(() => {
    try {
      if (localStorage.getItem(ATTRIBUTION_KEY)) return;

      const params = new URLSearchParams(window.location.search);
      let referrerHost = "";
      try {
        referrerHost = document.referrer ? new URL(document.referrer).hostname : "";
      } catch {}
      if (referrerHost === window.location.hostname) referrerHost = "";

      const attribution = {
        utm_source: params.get("utm_source"),
        utm_medium: params.get("utm_medium"),
        utm_campaign: params.get("utm_campaign"),
        utm_content: params.get("utm_content"),
        referrer_host: referrerHost || null,
        landing_path: window.location.pathname,
      };
      localStorage.setItem(ATTRIBUTION_KEY, JSON.stringify(attribution));
    } catch {}
  }, []);

  return null;
}
