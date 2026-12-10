import { NextResponse } from "next/server";
import { ehAdmin } from "@/lib/server/session";

export async function GET() {
  return NextResponse.json({ admin: await ehAdmin() });
}
