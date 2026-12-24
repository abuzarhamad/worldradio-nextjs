import { NextResponse } from "next/server";
import { radioBrowserFetch } from "@/lib/radio-browser";
import type { RadioCountry } from "@/types/radio";

export async function GET() {
  try {
    const countries = await radioBrowserFetch<RadioCountry[]>("/json/countries", { order: "stationcount", reverse: true });
    return NextResponse.json(countries.filter((country) => country.name && country.stationcount > 0), { headers: { "Cache-Control": "public, s-maxage=3600, stale-while-revalidate=86400" } });
  } catch (error) {
    console.error("Country lookup failed", error);
    return NextResponse.json({ error: "Unable to load countries right now." }, { status: 502 });
  }
}
