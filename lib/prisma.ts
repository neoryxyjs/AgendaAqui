import { PrismaClient } from '@prisma/client'

const globalForPrisma = globalThis as unknown as {
  prisma: PrismaClient | undefined
}

export const prisma = globalForPrisma.prisma ?? new PrismaClient()

if (process.env.NODE_ENV !== 'production') globalForPrisma.prisma = prisma

// Función helper para ejecutar queries con contexto de usuario para RLS
export async function withUserContext<T>(
  userId: string,
  callback: () => Promise<T>
): Promise<T> {
  // Establecer el contexto del usuario antes de ejecutar la query
  await prisma.$executeRawUnsafe(`SET LOCAL app.user_id = '${userId}'`)
  try {
    return await callback()
  } finally {
    // Limpiar el contexto después
    await prisma.$executeRawUnsafe(`RESET app.user_id`)
  }
}

// Función helper para establecer el contexto del usuario (para uso en transacciones)
export async function setUserContext(userId: string) {
  await prisma.$executeRawUnsafe(`SET LOCAL app.user_id = '${userId}'`)
}

