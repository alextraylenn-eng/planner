import { NextResponse } from "next/server";
import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { taskUpdateSchema } from "@/lib/validation";

interface Params {
  params: {
    id: string;
  };
}

export async function PATCH(request: Request, { params }: Params) {
  const data = await request.json();
  const parsed = taskUpdateSchema.safeParse(data);

  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.flatten() }, { status: 400 });
  }

  const payload = parsed.data;
  const updated = await prisma.task.update({
    where: { id: params.id },
    data: {
      ...payload,
      description: payload.description ?? null,
      durationMin: payload.durationMin ?? null,
      energy: payload.energy ?? null,
      context: payload.context ?? null,
      start: payload.start ? new Date(payload.start) : null,
      date: payload.date ? startOfDay(new Date(payload.date)) : undefined,
    },
  });

  return NextResponse.json(updated);
}

export async function DELETE(_request: Request, { params }: Params) {
  await prisma.task.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
