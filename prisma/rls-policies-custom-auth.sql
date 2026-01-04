-- ============================================
-- Row Level Security (RLS) Policies para AgendaAqui
-- VERSIÓN PARA AUTENTICACIÓN CUSTOM (sin Supabase Auth)
-- ============================================
-- Ejecuta este script en Supabase SQL Editor
-- Para acceder: Dashboard > SQL Editor > New Query

-- ============================================
-- 1. HABILITAR RLS EN TODAS LAS TABLAS
-- ============================================

ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE appointments ENABLE ROW LEVEL SECURITY;
ALTER TABLE whatsapp_configs ENABLE ROW LEVEL SECURITY;

-- ============================================
-- 2. FUNCIÓN HELPER PARA OBTENER USER ID DEL CONTEXTO
-- ============================================

-- Esta función obtiene el userId del contexto de la sesión
CREATE OR REPLACE FUNCTION get_user_id()
RETURNS TEXT AS $$
BEGIN
  RETURN current_setting('app.user_id', true);
EXCEPTION
  WHEN OTHERS THEN
    RETURN NULL;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================
-- 3. POLÍTICAS PARA TABLA 'users'
-- ============================================

-- Los usuarios pueden ver su propio registro
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (id = get_user_id());

-- Los usuarios pueden actualizar su propio registro
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (id = get_user_id());

-- Permitir inserción durante el registro
-- (La API manejará la validación)
CREATE POLICY "Allow user registration"
ON users FOR INSERT
WITH CHECK (true);

-- ============================================
-- 4. POLÍTICAS PARA TABLA 'appointments'
-- ============================================

-- Los usuarios pueden ver solo sus propias citas
CREATE POLICY "Users can view own appointments"
ON appointments FOR SELECT
USING ("userId" = get_user_id());

-- Los usuarios pueden crear citas para sí mismos
CREATE POLICY "Users can create own appointments"
ON appointments FOR INSERT
WITH CHECK ("userId" = get_user_id());

-- Los usuarios pueden actualizar sus propias citas
CREATE POLICY "Users can update own appointments"
ON appointments FOR UPDATE
USING ("userId" = get_user_id());

-- Los usuarios pueden eliminar sus propias citas
CREATE POLICY "Users can delete own appointments"
ON appointments FOR DELETE
USING ("userId" = get_user_id());

-- ============================================
-- 5. POLÍTICAS PARA TABLA 'whatsapp_configs'
-- ============================================

-- Los usuarios pueden ver solo su propia configuración
CREATE POLICY "Users can view own whatsapp config"
ON whatsapp_configs FOR SELECT
USING ("userId" = get_user_id());

-- Los usuarios pueden crear su propia configuración
CREATE POLICY "Users can create own whatsapp config"
ON whatsapp_configs FOR INSERT
WITH CHECK ("userId" = get_user_id());

-- Los usuarios pueden actualizar su propia configuración
CREATE POLICY "Users can update own whatsapp config"
ON whatsapp_configs FOR UPDATE
USING ("userId" = get_user_id());

-- Los usuarios pueden eliminar su propia configuración
CREATE POLICY "Users can delete own whatsapp config"
ON whatsapp_configs FOR DELETE
USING ("userId" = get_user_id());

-- ============================================
-- NOTA IMPORTANTE:
-- ============================================
-- Como estás usando autenticación custom, necesitarás
-- establecer el contexto del usuario en cada conexión.
-- 
-- Esto se hace en Prisma usando:
-- prisma.$executeRaw`SET LOCAL app.user_id = ${userId}`
--
-- O puedes crear un middleware en tu aplicación que
-- establezca esto automáticamente antes de cada query.

