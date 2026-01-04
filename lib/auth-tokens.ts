import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "your-secret-key-change-in-production";

export interface TokenPayload {
  userId: string;
  email: string;
}

/**
 * Genera un token JWT para el usuario
 */
export function generateToken(payload: TokenPayload): string {
  return jwt.sign(payload, JWT_SECRET, {
    expiresIn: "30d", // Token válido por 30 días
  });
}

/**
 * Verifica y decodifica un token JWT
 */
export function verifyToken(token: string): TokenPayload | null {
  try {
    const decoded = jwt.verify(token, JWT_SECRET) as TokenPayload;
    return decoded;
  } catch (error) {
    return null;
  }
}

/**
 * Invalida un token (en producción, usar una blacklist en Redis)
 * Por ahora, simplemente verificamos que el token sea válido
 */
export function invalidateToken(token: string): boolean {
  // En producción, agregar el token a una blacklist
  // Por ahora, solo verificamos que sea válido
  return verifyToken(token) !== null;
}


