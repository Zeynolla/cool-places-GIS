import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@coolplaces/database";
import { auth } from "@/auth";

export async function POST(request: NextRequest) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json(
      { error: "Войдите через Google, чтобы сохранять места в избранное" },
      { status: 401 }
    );
  }

  const body = (await request.json()) as { placeId?: string };
  if (!body.placeId) {
    return NextResponse.json({ error: "Не указан placeId" }, { status: 400 });
  }

  const existing = await prisma.savedPlace.findUnique({
    where: {
      userId_placeId: {
        userId: session.user.id,
        placeId: body.placeId,
      },
    },
  });

  if (existing) {
    await prisma.savedPlace.delete({ where: { id: existing.id } });
    return NextResponse.json({ saved: false });
  }

  await prisma.savedPlace.create({
    data: {
      userId: session.user.id,
      placeId: body.placeId,
    },
  });

  return NextResponse.json({ saved: true });
}
