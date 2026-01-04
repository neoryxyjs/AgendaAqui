import { NextResponse } from "next/server";
import { createUser, getUserByEmail } from "@/lib/auth";
import { generateToken } from "@/lib/auth-tokens";
import { cookies } from "next/headers";

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const { email, password, name, plan } = body;

    // Validaciones
    if (!email || !password || !name) {
      return NextResponse.json(
        { error: "Todos los campos son requeridos" },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { error: "La contraseña debe tener al menos 6 caracteres" },
        { status: 400 }
      );
    }

    // Verificar si el usuario ya existe
    const existingUser = await getUserByEmail(email);
    if (existingUser) {
      return NextResponse.json(
        { error: "Este correo electrónico ya está registrado" },
        { status: 409 }
      );
    }

    // Crear usuario (plan por defecto es "free" si no se especifica)
    const user = await createUser(email, password, name, plan || "free");

    // Generar token JWT
    const token = generateToken({
      userId: user.id,
      email: user.email,
    });

    // Guardar token en cookie httpOnly
    const cookieStore = await cookies();
    cookieStore.set("auth_token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 30, // 30 días
      path: "/",
    });

    return NextResponse.json({
      success: true,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        plan: user.plan,
      },
      token, // También retornar token para localStorage (opcional)
      message: "Usuario creado exitosamente",
    });
  } catch (error) {
    console.error("Error registering user:", error);
    return NextResponse.json(
      { error: "Error al crear la cuenta" },
      { status: 500 }
    );
  }
}

