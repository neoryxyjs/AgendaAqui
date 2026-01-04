import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener configuración del widget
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

    let config = await prisma.widgetConfig.findUnique({
      where: { userId },
    });

    // Si no existe, crear uno por defecto
    if (!config) {
      config = await prisma.widgetConfig.create({
        data: {
          userId,
          primaryColor: "#667eea",
          secondaryColor: "#764ba2",
          borderRadius: "rounded-lg",
          fontFamily: "Inter",
          showLogo: false,
        },
      });
    }

    return NextResponse.json({ config });
  } catch (error) {
    console.error("Error fetching widget config:", error);
    return NextResponse.json(
      { error: "Error al obtener configuración" },
      { status: 500 }
    );
  }
}

// Actualizar configuración del widget
export async function PATCH(request: Request) {
  try {
    const body = await request.json();
    const { userId, ...config } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const updatedConfig = await prisma.widgetConfig.upsert({
      where: { userId },
      update: config,
      create: {
        userId,
        primaryColor: config.primaryColor || "#667eea",
        secondaryColor: config.secondaryColor || "#764ba2",
        borderRadius: config.borderRadius || "rounded-lg",
        fontFamily: config.fontFamily || "Inter",
        showLogo: config.showLogo || false,
        logoUrl: config.logoUrl || null,
        customCss: config.customCss || null,
      },
    });

    return NextResponse.json({
      success: true,
      config: updatedConfig,
    });
  } catch (error) {
    console.error("Error updating widget config:", error);
    return NextResponse.json(
      { error: "Error al actualizar configuración" },
      { status: 500 }
    );
  }
}

