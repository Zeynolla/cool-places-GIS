import { NextRequest, NextResponse } from "next/server";
import { getPublishedPlaces } from "@/lib/queries";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get("category");
  const q = searchParams.get("q");
  const district = searchParams.get("district");
  const bboxParam = searchParams.get("bbox");

  let bbox: [number, number, number, number] | null = null;
  if (bboxParam) {
    const parts = bboxParam.split(",").map(Number);
    if (parts.length === 4 && parts.every((n) => Number.isFinite(n))) {
      bbox = [parts[0], parts[1], parts[2], parts[3]];
    }
  }

  const places = await getPublishedPlaces({ category, q, district, bbox });
  return NextResponse.json({ places });
}
