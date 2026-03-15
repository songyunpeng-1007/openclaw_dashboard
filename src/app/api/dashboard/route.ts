import { NextResponse } from "next/server";
import { loadDashboardData } from "@/data/dashboardService";

export const runtime = "nodejs";

export async function GET() {
  const data = await loadDashboardData();

  return NextResponse.json(data, {
    headers: {
      "Cache-Control": "no-store"
    }
  });
}

