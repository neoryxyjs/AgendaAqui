import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener notas de un cliente
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const clientPhone = searchParams.get("clientPhone");

    if (!userId || !clientPhone) {
      return NextResponse.json(
        { error: "userId y clientPhone son requeridos" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const notes = await prisma.clientNote.findMany({
      where: {
        userId,
        clientPhone,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ notes });
  } catch (error) {
    console.error("Error fetching client notes:", error);
    return NextResponse.json(
      { error: "Error al obtener notas" },
      { status: 500 }
    );
  }
}

// Crear o actualizar nota
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { userId, clientPhone, note } = body;

    if (!userId || !clientPhone || !note) {
      return NextResponse.json(
        { error: "userId, clientPhone y note son requeridos" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const clientNote = await prisma.clientNote.create({
      data: {
        userId,
        clientPhone,
        note,
      },
    });

    return NextResponse.json({
      success: true,
      note: clientNote,
    });
  } catch (error) {
    console.error("Error creating client note:", error);
    return NextResponse.json(
      { error: "Error al crear nota" },
      { status: 500 }
    );
  }
}

// Eliminar nota
export async function DELETE(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const id = searchParams.get("id");
    const userId = searchParams.get("userId");

    if (!id || !userId) {
      return NextResponse.json(
        { error: "id y userId son requeridos" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    await prisma.clientNote.delete({
      where: { id },
    });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Error deleting client note:", error);
    return NextResponse.json(
      { error: "Error al eliminar nota" },
      { status: 500 }
    );
  }
}

