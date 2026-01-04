import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener todos los servicios de un usuario
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const services = await prisma.service.findMany({
      where: { userId },
      orderBy: { createdAt: "desc" },
    });

    return NextResponse.json({ services });
  } catch (error) {
    console.error("Error fetching services:", error);
    return NextResponse.json(
      { error: "Error al obtener los servicios" },
      { status: 500 }
    );
  }
}

// Crear nuevo servicio
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { name, description, duration, price, userId } = body;

    if (!userId || !name || !duration) {
      return NextResponse.json(
        { error: "userId, name y duration son requeridos" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const service = await prisma.service.create({
      data: {
        name,
        description: description || null,
        duration: parseInt(duration),
        price: price ? parseFloat(price) : null,
        userId,
      },
    });

    return NextResponse.json({
      success: true,
      service,
      message: "Servicio creado exitosamente",
    });
  } catch (error) {
    console.error("Error creating service:", error);
    return NextResponse.json(
      { error: "Error al crear el servicio" },
      { status: 500 }
    );
  }
}

// Actualizar servicio
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { id, name, description, duration, price, isActive, userId } = body;

    if (!id || !userId) {
      return NextResponse.json(
        { error: "id y userId son requeridos" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const service = await prisma.service.update({
      where: { id },
      data: {
        ...(name && { name }),
        ...(description !== undefined && { description }),
        ...(duration && { duration: parseInt(duration) }),
        ...(price !== undefined && { price: price ? parseFloat(price) : null }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    return NextResponse.json({
      success: true,
      service,
      message: "Servicio actualizado exitosamente",
    });
  } catch (error) {
    console.error("Error updating service:", error);
    return NextResponse.json(
      { error: "Error al actualizar el servicio" },
      { status: 500 }
    );
  }
}

// Eliminar servicio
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

    await prisma.service.delete({
      where: { id },
    });

    return NextResponse.json({
      success: true,
      message: "Servicio eliminado exitosamente",
    });
  } catch (error) {
    console.error("Error deleting service:", error);
    return NextResponse.json(
      { error: "Error al eliminar el servicio" },
      { status: 500 }
    );
  }
}

