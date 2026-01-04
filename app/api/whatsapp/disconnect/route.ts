import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { disconnectWhatsApp } from "@/lib/whatsapp-baileys";

// Desconectar WhatsApp
export async function POST(request: Request) {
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

    // Desconectar
    await disconnectWhatsApp(userId);

    // Desactivar en la base de datos
    await prisma.whatsAppConfig.update({
      where: { userId },
      data: { isActive: false },
    });

    return NextResponse.json({
      success: true,
      message: "WhatsApp desconectado exitosamente",
    });
  } catch (error) {
    console.error("Error in WhatsApp disconnect:", error);
    return NextResponse.json(
      { error: "Error al desconectar WhatsApp" },
      { status: 500 }
    );
  }
}

