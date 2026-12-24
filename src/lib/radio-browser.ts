
const BASE_URL = ( "https://de1.api.radio-browser.info"
).replace(/\/$/, "");

type RadioParams = Record<
  string,
  string | number | boolean | undefined
>;

export async function radioBrowserFetch<T>(
  path: string,
  params?: RadioParams,
  revalidate = 300
): Promise<T> {
  const url = new URL(`${BASE_URL}${path}`);

  for (const [key, value] of Object.entries(params ?? {})) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(key, String(value));
    }
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 10000);

  try {
    const response = await fetch(url, {
      headers: {
        "User-Agent": "WorldRadioLive/1.0",
      },
      signal: controller.signal,
      next: {
        revalidate,
      },
    });

    if (!response.ok) {
      throw new Error(
        `Radio directory returned ${response.status}`
      );
    }

    return (await response.json()) as T;
  } finally {
    clearTimeout(timeout);
  }
}
