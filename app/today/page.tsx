import { startOfDay } from "date-fns";

import { prisma } from "@/lib/prisma";
import { parseDay } from "@/lib/date-utils";
import type { PlannerData } from "@/lib/types";

import TodayClient from "./today-client";

interface TodayPageProps {
  searchParams?: {
    date?: string;
  };
}

export default async function TodayPage({ searchParams }: TodayPageProps) {
  const day = parseDay(searchParams?.date ?? undefined);
  const dateStart = startOfDay(day);

  const [tasks, notes, dump] = await Promise.all([
    prisma.task.findMany({
      where: { date: dateStart },
      orderBy: [{ start: "asc" }, { createdAt: "asc" }],
    }),
    prisma.note.findMany({
      where: { date: dateStart },
      orderBy: { createdAt: "asc" },
    }),
    prisma.dumpItem.findMany({
      where: { date: dateStart },
      orderBy: { createdAt: "asc" },
    }),
  ]);

  const remember = notes.find((note) => note.title.toLowerCase() === "remember") ?? null;
  const filteredNotes = notes.filter((note) => note.id !== remember?.id);

  const data: PlannerData = {
    tasks: tasks.map((task) => ({
      id: task.id,
      title: task.title,
      description: task.description,
      bucket: task.bucket,
      status: task.status,
      start: task.start ? task.start.toISOString() : null,
      durationMin: task.durationMin,
      energy: task.energy,
      context: task.context,
      tags: task.tags,
      date: task.date.toISOString(),
      createdAt: task.createdAt.toISOString(),
      updatedAt: task.updatedAt.toISOString(),
    })),
    notes: filteredNotes.map((note) => ({
      id: note.id,
      title: note.title,
      body: note.body,
      date: note.date.toISOString(),
      taskId: note.taskId,
      createdAt: note.createdAt.toISOString(),
      updatedAt: note.updatedAt.toISOString(),
    })),
    dump: dump.map((item) => ({
      id: item.id,
      title: item.title,
      notes: item.notes,
      date: item.date.toISOString(),
      createdAt: item.createdAt.toISOString(),
      updatedAt: item.updatedAt.toISOString(),
    })),
    remember: remember
      ? {
          id: remember.id,
          title: remember.title,
          body: remember.body,
          date: remember.date.toISOString(),
          taskId: remember.taskId,
          createdAt: remember.createdAt.toISOString(),
          updatedAt: remember.updatedAt.toISOString(),
        }
      : null,
  };

  return <TodayClient date={dateStart.toISOString()} initialData={data} />;
}
