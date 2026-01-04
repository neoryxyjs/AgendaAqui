-- ============================================
-- Row Level Security (RLS) Policies para AgendaAqui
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
-- 2. POLÍTICAS PARA TABLA 'users'
-- ============================================

-- Los usuarios pueden ver su propio registro
CREATE POLICY "Users can view own profile"
ON users FOR SELECT
USING (auth.uid()::text = id);

-- Los usuarios pueden actualizar su propio registro
CREATE POLICY "Users can update own profile"
ON users FOR UPDATE
USING (auth.uid()::text = id);

-- Permitir inserción durante el registro (esto se manejará desde la API)
-- Por ahora, permitimos que se inserten usuarios (la API manejará la validación)
CREATE POLICY "Allow user registration"
ON users FOR INSERT
WITH CHECK (true);

-- ============================================
-- 3. POLÍTICAS PARA TABLA 'appointments'
-- ============================================

-- Los usuarios pueden ver solo sus propias citas
CREATE POLICY "Users can view own appointments"
ON appointments FOR SELECT
USING (auth.uid()::text = "userId");

-- Los usuarios pueden crear citas para sí mismos
CREATE POLICY "Users can create own appointments"
ON appointments FOR INSERT
WITH CHECK (auth.uid()::text = "userId");

-- Los usuarios pueden actualizar sus propias citas
CREATE POLICY "Users can update own appointments"
ON appointments FOR UPDATE
USING (auth.uid()::text = "userId");

-- Los usuarios pueden eliminar sus propias citas
CREATE POLICY "Users can delete own appointments"
ON appointments FOR DELETE
USING (auth.uid()::text = "userId");

-- ============================================
-- 4. POLÍTICAS PARA TABLA 'whatsapp_configs'
-- ============================================

-- Los usuarios pueden ver solo su propia configuración
CREATE POLICY "Users can view own whatsapp config"
ON whatsapp_configs FOR SELECT
USING (auth.uid()::text = "userId");

-- Los usuarios pueden crear su propia configuración
CREATE POLICY "Users can create own whatsapp config"
ON whatsapp_configs FOR INSERT
WITH CHECK (auth.uid()::text = "userId");

-- Los usuarios pueden actualizar su propia configuración
CREATE POLICY "Users can update own whatsapp config"
ON whatsapp_configs FOR UPDATE
USING (auth.uid()::text = "userId");

-- Los usuarios pueden eliminar su propia configuración
CREATE POLICY "Users can delete own whatsapp config"
ON whatsapp_configs FOR DELETE
USING (auth.uid()::text = "userId");

-- ============================================
-- NOTA IMPORTANTE:
-- ============================================
-- Estas políticas asumen que estás usando Supabase Auth
-- Si estás usando autenticación custom (como actualmente),
-- necesitarás ajustar las políticas para usar el userId directamente
-- desde el contexto de la aplicación en lugar de auth.uid()
--
-- Para autenticación custom, las políticas deberían ser:
-- USING ("userId" = current_setting('app.user_id', true))
--
-- Y necesitarías establecer el contexto en cada request:
-- SET LOCAL app.user_id = 'user-id-here';

