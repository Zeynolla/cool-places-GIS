import { NextResponse } from "next/server";
import { getCuratedRoutes } from "@/lib/queries";

export async function GET() {
  const routes = await getCuratedRoutes();
  return NextResponse.json({ routes });
}
