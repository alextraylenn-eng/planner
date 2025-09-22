import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { parseDay } from "@/lib/date-utils";
import { taskCreateSchema } from "@/lib/validation";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const dayParam = searchParams.get("date");
  const day = parseDay(dayParam);
  const dateStart = startOfDay(day);

  const tasks = await prisma.task.findMany({
    where: { date: dateStart },
    orderBy: [{ start: "asc" }, { createdAt: "asc" }],
  });

  return NextResponse.json(tasks);
}

export async function POST(request: Request) {
  const data = await request.json();
  const parsed = taskCreateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const { title, description, bucket, status, start, durationMin, energy, context, tags = [], date } = parsed.data;

  const created = await prisma.task.create({
    data: {
      title,
      description: description ?? null,
      bucket,
      status,
      start: start ? new Date(start) : null,
      durationMin: durationMin ?? null,
      energy: energy ?? null,
      context: context ?? null,
      tags,
      date: startOfDay(new Date(date)),
    },
  });

  return NextResponse.json(created, { status: 201 });
}
