import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { connectWhatsApp, getConnectionState, clearWhatsAppSession } from "@/lib/whatsapp-baileys";

// Conectar WhatsApp con Baileys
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

    // Verificar que WhatsApp esté configurado
    const config = await prisma.whatsAppConfig.findUnique({
      where: { userId },
    });

    if (!config) {
      return NextResponse.json(
        { error: "WhatsApp no está configurado. Por favor, configura WhatsApp primero." },
        { status: 400 }
      );
    }

    if (config.provider !== "baileys" && config.type !== "normal") {
      return NextResponse.json(
        { error: "Este endpoint es solo para WhatsApp con Baileys" },
        { status: 400 }
      );
    }

    // Conectar WhatsApp
    try {
      // SIEMPRE limpiar sesión anterior para forzar nuevo QR
      // Esto asegura que se genere un QR fresco cada vez
      console.log('🧹 Limpiando sesión anterior para generar nuevo QR...');
      await clearWhatsAppSession(userId);
      
      // Esperar un momento para que se complete la limpieza
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Iniciar conexión de forma asíncrona
      console.log('🚀 Iniciando conexión WhatsApp con sesión limpia...');
      connectWhatsApp(userId).catch((error) => {
        console.error("❌ Error en conexión asíncrona:", error);
      });
      
      // Esperar tiempo suficiente para que se genere el QR
      // El QR puede tardar 2-5 segundos en generarse
      await new Promise(resolve => setTimeout(resolve, 5000));
      
      const state = getConnectionState();
      
      console.log("📊 Estado de conexión devuelto:", {
        isConnected: state.isConnected,
        isConnecting: state.isConnecting,
        hasQR: !!state.qrCode,
        qrLength: state.qrCode?.length || 0,
      });

      return NextResponse.json({
        success: true,
        message: state.qrCode ? "QR code generado. Escanea el código." : "Conectando WhatsApp...",
        state,
      });
    } catch (error: any) {
      return NextResponse.json(
        {
          error: error.message || "Error al conectar WhatsApp",
          details: process.env.NODE_ENV === 'development' ? error.stack : undefined,
        },
        { status: 500 }
      );
    }
  } catch (error: any) {
    console.error("Error in WhatsApp connect:", error);
    return NextResponse.json(
      { error: "Error al procesar la solicitud" },
      { status: 500 }
    );
  }
}

// Obtener estado de la conexión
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

    const state = getConnectionState();

    return NextResponse.json({
      state,
    });
  } catch (error) {
    console.error("Error getting connection state:", error);
    return NextResponse.json(
      { error: "Error al obtener el estado" },
      { status: 500 }
    );
  }
}

