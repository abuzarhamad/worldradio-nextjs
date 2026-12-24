import { NextRequest, NextResponse } from "next/server";
import { radioBrowserFetch } from "@/lib/radio-browser";
import type { RadioStation } from "@/types/radio";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const limit = Math.min(Math.max(Number(params.get("limit") || 30), 1), 100);
  const offset = Math.max(Number(params.get("offset") || 0), 0);
  const order = ["clickcount", "votes", "name", "bitrate"].includes(params.get("order") || "") ? params.get("order")! : "clickcount";
  const search = params.get("search")?.trim();
  const country = params.get("country")?.trim();
  const tag = params.get("tag")?.trim();

  try {
    const path = search ? "/json/stations/search" : country ? `/json/stations/bycountry/${encodeURIComponent(country)}` : tag ? `/json/stations/bytag/${encodeURIComponent(tag)}` : "/json/stations/search";
    const stations = await radioBrowserFetch<RadioStation[]>(path, {
      name: search || undefined, hidebroken: true, limit, offset, order, reverse: true,
    });
    return NextResponse.json(stations, { headers: { "Cache-Control": "public, s-maxage=30, stale-while-revalidate=120" } });
  } catch (error) {
    console.error("Station lookup failed", error);
    return NextResponse.json({ error: "Unable to load radio stations right now." }, { status: 502 });
  }
}
