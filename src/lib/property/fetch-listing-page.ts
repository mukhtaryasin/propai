function stripHtml(html: string) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function listingFetchHeaders(url: string): HeadersInit {
  const origin = new URL(url).origin;
  return {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36",
    Accept:
      "text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,*/*;q=0.8",
    "Accept-Language": "en-AU,en;q=0.9",
    Referer: `${origin}/`,
    "Cache-Control": "no-cache",
  };
}

function sleep(ms: number) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function fetchErrorMessage(status: number, host: string): string {
  if (status === 429) {
    return `${host} blocked automated access (rate limited). Try again in a minute or enter details manually.`;
  }
  if (status === 403) {
    return `${host} blocked automated access. Please enter property details manually.`;
  }
  return `Could not fetch listing page (HTTP ${status})`;
}

export async function fetchPropertyPageText(url: string) {
  const parsed = new URL(url);
  const maxAttempts = 3;
  let lastStatus = 0;

  for (let attempt = 1; attempt <= maxAttempts; attempt++) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 15_000);

    try {
      const res = await fetch(url, {
        signal: controller.signal,
        headers: listingFetchHeaders(url),
        redirect: "follow",
      });

      lastStatus = res.status;

      if (res.status === 429 || res.status === 503) {
        if (attempt < maxAttempts) {
          await sleep(attempt * 1500);
          continue;
        }
        throw new Error(fetchErrorMessage(res.status, parsed.host));
      }

      if (!res.ok) {
        throw new Error(fetchErrorMessage(res.status, parsed.host));
      }

      const html = await res.text();
      const text = stripHtml(html).slice(0, 18_000);
      if (text.length < 50) {
        throw new Error(
          "Listing page did not return enough readable content. Try manual entry."
        );
      }
      return text;
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new Error("Listing page request timed out. Try again or use manual entry.");
      }
      throw error;
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new Error(fetchErrorMessage(lastStatus || 429, parsed.host));
}
