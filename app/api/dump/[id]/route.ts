import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

interface Params {
  params: {
    id: string;
  };
}

export async function DELETE(_request: Request, { params }: Params) {
  await prisma.dumpItem.delete({ where: { id: params.id } });
  return NextResponse.json({ success: true });
}
