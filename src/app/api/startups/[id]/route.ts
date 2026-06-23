/**
 * API Route: /api/startups/[id]
 * GET    - Get single startup with full details
 * DELETE - Remove a startup
 */

import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const startup = await prisma.startup.findUnique({
      where: { id },
      include: {
        sources: {
          orderBy: { createdAt: "desc" },
        },
        hiringSignals: {
          orderBy: { date: "desc" },
        },
      },
    });

    if (!startup) {
      return NextResponse.json(
        { error: "Startup not found" },
        { status: 404 }
      );
    }

    return NextResponse.json({ startup });
  } catch (error) {
    console.error("GET /api/startups/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to fetch startup" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    await prisma.startup.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("DELETE /api/startups/[id] error:", error);
    return NextResponse.json(
      { error: "Failed to delete startup" },
      { status: 500 }
    );
  }
}
