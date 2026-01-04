# Configuración de Base de Datos con Supabase

Este proyecto usa **Supabase** (PostgreSQL) como base de datos.

## 🚀 Configuración Rápida

### 1. Crear Proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto
3. Espera a que se complete la configuración (2-3 minutos)

### 2. Obtener Credenciales

Desde el Dashboard de Supabase (Settings > API):
- **Project URL**: `https://xxxxx.supabase.co`
- **anon public key**: Para el cliente
- **service_role key**: Para operaciones admin (mantener secreta)

Desde Settings > Database:
- **Connection string (URI)**: Para Prisma
  - Formato: `postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres`
  - Reemplaza `[PASSWORD]` con tu contraseña de base de datos

### 3. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui

# Database Connection String (para Prisma)
DATABASE_URL=postgresql://postgres:TU_PASSWORD@db.tu-proyecto.supabase.co:5432/postgres
```

### 4. Instalar y Configurar

```bash
# Instalar dependencias
npm install

# Generar cliente Prisma
npm run db:generate

# Crear tablas en Supabase
npm run db:push
```

### 5. Verificar

```bash
# Abrir Prisma Studio para ver datos
npm run db:studio
```

## 📊 Estructura de Tablas

1. **users**: Usuarios con autenticación
2. **appointments**: Citas con prevención de conflictos
3. **whatsapp_configs**: Configuración de WhatsApp

## 📚 Documentación Completa

Para instrucciones detalladas, consulta [SETUP_SUPABASE.md](./SETUP_SUPABASE.md)
