import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { dumpCreateSchema } from "@/lib/validation";
import { parseDay } from "@/lib/date-utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const day = parseDay(searchParams.get("date"));
  const items = await prisma.dumpItem.findMany({
    where: { date: startOfDay(day) },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(items);
}

export async function POST(request: Request) {
  const data = await request.json();
  const parsed = dumpCreateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const created = await prisma.dumpItem.create({
    data: {
      title: payload.title,
      notes: payload.notes ?? null,
      date: startOfDay(new Date(payload.date)),
    },
  });

  return NextResponse.json(created, { status: 201 });
}
