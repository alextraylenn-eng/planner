import { PrismaClient, Bucket, Status } from "@prisma/client";
import { setHours, setMinutes, startOfDay } from "date-fns";

const prisma = new PrismaClient();

async function main() {
  const today = startOfDay(new Date());

  await prisma.dumpItem.deleteMany();
  await prisma.note.deleteMany();
  await prisma.task.deleteMany();

  const scheduled1 = await prisma.task.create({
    data: {
      title: "Biomechanics tutorial",
      bucket: Bucket.PRIORITY,
      status: Status.NOT_STARTED,
      start: setMinutes(setHours(today, 10), 0),
      durationMin: 60,
      tags: ["UNI"],
      context: "UNI",
      date: today,
    },
  });

  const scheduled2 = await prisma.task.create({
    data: {
      title: "Ballet practice",
      bucket: Bucket.PRIORITY,
      status: Status.NOT_STARTED,
      start: setMinutes(setHours(today, 13), 0),
      durationMin: 90,
      tags: ["DANCE"],
      context: "ANYWHERE",
      date: today,
    },
  });

  await prisma.task.create({
    data: {
      title: "Call project partner",
      bucket: Bucket.PRIORITY,
      status: Status.ON,
      tags: ["CAPSTONE"],
      context: "PHONE",
      date: today,
    },
  });

  await prisma.task.createMany({
    data: [
      {
        title: "Outline research summary",
        bucket: Bucket.PRIORITY,
        status: Status.NOT_STARTED,
        tags: ["BIOL112"],
        context: "COMPUTER",
        date: today,
      },
      {
        title: "Prep for chemistry lab",
        bucket: Bucket.PRIORITY,
        status: Status.NOT_STARTED,
        tags: ["CHEM"],
        context: "UNI",
        date: today,
      },
      {
        title: "Review lecture notes",
        bucket: Bucket.PRIORITY,
        status: Status.NOT_STARTED,
        tags: ["STUDY"],
        context: "ANYWHERE",
        date: today,
      },
      {
        title: "Water plants",
        bucket: Bucket.SHOULD_COULD,
        status: Status.NOT_STARTED,
        context: "HOME",
        date: today,
      },
      {
        title: "Read fiction for fun",
        bucket: Bucket.SHOULD_COULD,
        status: Status.NOT_STARTED,
        date: today,
      },
      {
        title: "Organize desk",
        bucket: Bucket.SHOULD_COULD,
        status: Status.NOT_STARTED,
        context: "HOME",
        date: today,
      },
    ],
  });

  await prisma.note.createMany({
    data: [
      {
        title: "Remember",
        body: "Focus on deep work before noon.",
        date: today,
      },
      {
        title: "Lab ideas",
        body: "Summarize key results before Friday.",
        date: today,
      },
    ],
  });

  await prisma.dumpItem.createMany({
    data: [
      { title: "Email Dr. Smith about meeting", date: today },
      { title: "Look up new choreography inspiration", date: today },
    ],
  });

  console.log(`Seeded tasks: ${scheduled1.title}, ${scheduled2.title}`);
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
