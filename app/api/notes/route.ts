import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { noteCreateSchema } from "@/lib/validation";
import { parseDay } from "@/lib/date-utils";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const day = parseDay(searchParams.get("date"));
  const notes = await prisma.note.findMany({
    where: { date: startOfDay(day) },
    orderBy: { createdAt: "asc" },
  });
  return NextResponse.json(notes);
}

export async function POST(request: Request) {
  const data = await request.json();
  const parsed = noteCreateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const created = await prisma.note.create({
    data: {
      title: payload.title,
      body: payload.body ?? null,
      date: startOfDay(new Date(payload.date)),
      taskId: payload.taskId ?? null,
    },
  });

  return NextResponse.json(created, { status: 201 });
}
