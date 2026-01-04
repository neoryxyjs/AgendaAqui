# Configuración de Supabase para AgendaAqui

## 🚀 Pasos para Configurar Supabase

### 1. Crear Proyecto en Supabase

1. Ve a [supabase.com](https://supabase.com) y crea una cuenta
2. Crea un nuevo proyecto
3. Espera a que se complete la configuración (2-3 minutos)

### 2. Obtener Credenciales

Una vez creado el proyecto, necesitas obtener:

#### Desde el Dashboard de Supabase:

1. **URL del Proyecto**: 
   - Ve a Settings > API
   - Copia la "Project URL" (ej: `https://xxxxx.supabase.co`)

2. **Anon Key**:
   - En la misma página (Settings > API)
   - Copia la "anon public" key

3. **Service Role Key** (opcional, para operaciones admin):
   - En Settings > API
   - Copia la "service_role" key (⚠️ mantener secreta)

4. **Connection String para Prisma**:
   - Ve a Settings > Database
   - En "Connection string" selecciona "URI"
   - Copia la URL (tendrá formato: `postgresql://postgres:[PASSWORD]@db.xxxxx.supabase.co:5432/postgres`)
   - Reemplaza `[PASSWORD]` con la contraseña de tu base de datos (la que configuraste al crear el proyecto)

### 3. Configurar Variables de Entorno

Crea un archivo `.env.local` en la raíz del proyecto:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_anon_key_aqui
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key_aqui

# Database Connection String (para Prisma)
DATABASE_URL=postgresql://postgres:TU_PASSWORD@db.tu-proyecto.supabase.co:5432/postgres
```

### 4. Instalar Dependencias

```bash
npm install
```

### 5. Generar Cliente de Prisma

```bash
npm run db:generate
```

### 6. Crear las Tablas en Supabase

Ejecuta la migración para crear todas las tablas:

```bash
npm run db:push
```

O si prefieres usar migraciones:

```bash
npm run db:migrate
```

### 7. Verificar la Instalación

Abre Prisma Studio para ver tus tablas:

```bash
npm run db:studio
```

## 📊 Estructura de la Base de Datos

### Tablas Creadas:

1. **users**
   - Almacena información de usuarios
   - Contraseñas hasheadas con bcrypt
   - Índice en email para búsquedas rápidas

2. **appointments**
   - Almacena todas las citas
   - Constraint único: previene doble reserva (date + time + userId)
   - Índices para búsquedas rápidas por fecha y usuario

3. **whatsapp_configs**
   - Configuración de WhatsApp por usuario
   - Almacena API keys y números de teléfono

## 🔒 Seguridad

- Las contraseñas se hashean con bcrypt antes de guardarse
- Usa variables de entorno para todas las credenciales
- El `SUPABASE_SERVICE_ROLE_KEY` solo debe usarse en el servidor (nunca en el cliente)
- El `NEXT_PUBLIC_SUPABASE_ANON_KEY` es seguro para usar en el cliente

## 🚀 Próximos Pasos

1. **Autenticación con Supabase Auth** (opcional):
   - Puedes usar Supabase Auth en lugar de autenticación custom
   - Más seguro y con funciones como reset de contraseña, OAuth, etc.

2. **Row Level Security (RLS)**:
   - Configura políticas de seguridad en Supabase
   - Los usuarios solo pueden ver/editar sus propias citas

3. **Realtime**:
   - Usa Supabase Realtime para actualizaciones en tiempo real
   - Las citas se actualizan automáticamente en todos los clientes

## 📝 Comandos Útiles

```bash
# Generar cliente Prisma
npm run db:generate

# Aplicar cambios al schema
npm run db:push

# Crear migración
npm run db:migrate

# Abrir Prisma Studio
npm run db:studio

# Ver logs de Supabase
# Ve a Dashboard > Logs en Supabase
```

## 🆘 Solución de Problemas

### Error: "relation does not exist"
- Ejecuta `npm run db:push` para crear las tablas

### Error: "connection refused"
- Verifica que la `DATABASE_URL` sea correcta
- Asegúrate de que el proyecto de Supabase esté activo

### Error: "password authentication failed"
- Verifica que la contraseña en `DATABASE_URL` sea correcta
- Puedes resetear la contraseña en Settings > Database

## 📚 Recursos

- [Documentación de Supabase](https://supabase.com/docs)
- [Documentación de Prisma](https://www.prisma.io/docs)
- [Guía de Prisma + Supabase](https://supabase.com/docs/guides/integrations/prisma)

