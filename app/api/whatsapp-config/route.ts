import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener configuración de WhatsApp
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

    const config = await prisma.whatsAppConfig.findUnique({
      where: { userId },
      select: {
        id: true,
        phoneNumber: true,
        type: true,
        provider: true,
        isActive: true,
        autoReply: true,
        welcomeMessage: true,
        confirmationMessage: true,
        reminderEnabled: true,
        createdAt: true,
        updatedAt: true,
        // No devolver información sensible
      },
    });

    return NextResponse.json({ config });
  } catch (error) {
    console.error("Error fetching WhatsApp config:", error);
    return NextResponse.json(
      { error: "Error al obtener la configuración" },
      { status: 500 }
    );
  }
}

// Crear o actualizar configuración de WhatsApp
export async function POST(request: Request) {
  try {
    const body = await request.json();
    const {
      userId,
      phoneNumber,
      type,
      provider,
      apiKey,
      apiSecret,
      accountSid,
      businessId,
      phoneNumberId,
      accessToken,
      webhookUrl,
      webhookSecret,
      autoReply,
      welcomeMessage,
      confirmationMessage,
      reminderEnabled,
    } = body;

    if (!userId || !phoneNumber) {
      return NextResponse.json(
        { error: "userId y phoneNumber son requeridos" },
        { status: 400 }
      );
    }

    // Validar formato del número de teléfono
    if (!phoneNumber.startsWith('+')) {
      return NextResponse.json(
        { error: "El número de teléfono debe incluir el código de país (ej: +56912345678)" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    // Limpiar valores vacíos (convertir strings vacíos a null)
    const cleanValue = (value: string | null | undefined): string | null => {
      if (value === "" || value === undefined) return null;
      return value;
    };

    const config = await prisma.whatsAppConfig.upsert({
      where: { userId },
      update: {
        phoneNumber,
        type: type || "business",
        provider: cleanValue(provider),
        apiKey: cleanValue(apiKey),
        apiSecret: cleanValue(apiSecret),
        accountSid: cleanValue(accountSid),
        businessId: cleanValue(businessId),
        phoneNumberId: cleanValue(phoneNumberId),
        accessToken: cleanValue(accessToken),
        webhookUrl: cleanValue(webhookUrl),
        webhookSecret: cleanValue(webhookSecret),
        autoReply: autoReply !== undefined ? autoReply : true,
        welcomeMessage: cleanValue(welcomeMessage),
        confirmationMessage: cleanValue(confirmationMessage),
        reminderEnabled: reminderEnabled !== undefined ? reminderEnabled : true,
      },
      create: {
        userId,
        phoneNumber,
        type: type || "business",
        provider: cleanValue(provider),
        apiKey: cleanValue(apiKey),
        apiSecret: cleanValue(apiSecret),
        accountSid: cleanValue(accountSid),
        businessId: cleanValue(businessId),
        phoneNumberId: cleanValue(phoneNumberId),
        accessToken: cleanValue(accessToken),
        webhookUrl: cleanValue(webhookUrl),
        webhookSecret: cleanValue(webhookSecret),
        autoReply: autoReply !== undefined ? autoReply : true,
        welcomeMessage: cleanValue(welcomeMessage),
        confirmationMessage: cleanValue(confirmationMessage),
        reminderEnabled: reminderEnabled !== undefined ? reminderEnabled : true,
        isActive: false, // Requiere activación manual
      },
    });

    return NextResponse.json({
      success: true,
      config: {
        id: config.id,
        phoneNumber: config.phoneNumber,
        type: config.type,
        provider: config.provider,
        isActive: config.isActive,
        autoReply: config.autoReply,
        reminderEnabled: config.reminderEnabled,
      },
      message: "Configuración de WhatsApp guardada exitosamente",
    });
  } catch (error: unknown) {
    console.error("Error saving WhatsApp config:", error);
    const errorMessage = error instanceof Error ? error.message : "Error al guardar la configuración";
    const errorStack = error instanceof Error ? error.stack : undefined;
    const errorCode = (error as { code?: string })?.code;
    
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === 'development' ? errorStack : undefined,
        code: errorCode,
      },
      { status: 500 }
    );
  }
}

// Actualizar configuración de WhatsApp
export async function PATCH(request: Request) {
  try {
    const body = await request.json() as {
      userId: string;
      isActive?: boolean;
      autoReply?: boolean;
      reminderEnabled?: boolean;
      welcomeMessage?: string;
      confirmationMessage?: string;
      [key: string]: unknown;
    };
    const { userId, isActive, autoReply, reminderEnabled, ...updates } = body;

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    const updateData: {
      isActive?: boolean;
      autoReply?: boolean;
      reminderEnabled?: boolean;
      welcomeMessage?: string | null;
      confirmationMessage?: string | null;
    } = {};
    if (isActive !== undefined) updateData.isActive = isActive;
    if (autoReply !== undefined) updateData.autoReply = autoReply;
    if (reminderEnabled !== undefined) updateData.reminderEnabled = reminderEnabled;
    if (updates.welcomeMessage !== undefined) updateData.welcomeMessage = updates.welcomeMessage;
    if (updates.confirmationMessage !== undefined) updateData.confirmationMessage = updates.confirmationMessage;

    const config = await prisma.whatsAppConfig.update({
      where: { userId },
      data: updateData,
    });

    return NextResponse.json({
      success: true,
      config: {
        id: config.id,
        phoneNumber: config.phoneNumber,
        type: config.type,
        provider: config.provider,
        isActive: config.isActive,
        autoReply: config.autoReply,
        reminderEnabled: config.reminderEnabled,
      },
      message: "Configuración actualizada exitosamente",
    });
  } catch (error) {
    console.error("Error updating WhatsApp config:", error);
    return NextResponse.json(
      { error: "Error al actualizar la configuración" },
      { status: 500 }
    );
  }
}

// Desconectar WhatsApp
export async function DELETE(request: Request) {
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

    await prisma.whatsAppConfig.update({
      where: { userId },
      data: {
        isActive: false,
        apiKey: null,
        apiSecret: null,
        accessToken: null,
      },
    });

    return NextResponse.json({
      success: true,
      message: "WhatsApp desconectado exitosamente",
    });
  } catch (error) {
    console.error("Error disconnecting WhatsApp:", error);
    return NextResponse.json(
      { error: "Error al desconectar WhatsApp" },
      { status: 500 }
    );
  }
}

