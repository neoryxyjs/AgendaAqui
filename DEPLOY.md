# 🚀 Guía de Deployment - AgendaAqui

Esta guía te ayudará a desplegar AgendaAqui en **Vercel** (frontend/backend) y **Railway** (base de datos).

## 📋 Tabla de Contenidos

1. [Prerequisitos](#prerequisitos)
2. [Desplegar Base de Datos en Railway](#desplegar-base-de-datos-en-railway)
3. [Desplegar Aplicación en Vercel](#desplegar-aplicación-en-vercel)
4. [Configurar Variables de Entorno](#configurar-variables-de-entorno)
5. [Configurar Google Calendar](#configurar-google-calendar)
6. [Verificar Deployment](#verificar-deployment)

---

## 📦 Prerequisitos

- Cuenta en [Vercel](https://vercel.com)
- Cuenta en [Railway](https://railway.app)
- Cuenta en [Google Cloud Console](https://console.cloud.google.com) (para Google Calendar)
- Git instalado localmente
- Repositorio Git (GitHub, GitLab, o Bitbucket)

---

## 🗄️ Desplegar Base de Datos en Railway

### Paso 1: Crear Proyecto en Railway

1. Ve a [railway.app](https://railway.app) y crea una cuenta
2. Haz clic en **"New Project"**
3. Selecciona **"Provision PostgreSQL"**

### Paso 2: Obtener Connection String

1. Una vez creada la base de datos, haz clic en el servicio PostgreSQL
2. Ve a la pestaña **"Variables"**
3. Copia el valor de `DATABASE_URL` (lo necesitarás para Vercel)

### Paso 3: Ejecutar Migraciones

**Opción A: Desde tu máquina local**

```bash
# Configura la variable DATABASE_URL temporalmente
export DATABASE_URL="tu-connection-string-de-railway"

# Genera el cliente de Prisma
npm run db:generate

# Ejecuta las migraciones
npm run db:push
```

**Opción B: Desde Railway CLI**

```bash
# Instala Railway CLI
npm i -g @railway/cli

# Inicia sesión
railway login

# Conecta al proyecto
railway link

# Ejecuta las migraciones
railway run npm run db:push
```

---

## ☁️ Desplegar Aplicación en Vercel

### Paso 1: Conectar Repositorio

1. Ve a [vercel.com](https://vercel.com) y crea una cuenta
2. Haz clic en **"Add New Project"**
3. Conecta tu repositorio Git (GitHub, GitLab, o Bitbucket)
4. Selecciona el repositorio de AgendaAqui

### Paso 2: Configurar Proyecto

Vercel detectará automáticamente que es un proyecto Next.js. Configura:

- **Framework Preset**: Next.js
- **Root Directory**: `./` (raíz del proyecto)
- **Build Command**: `npm run build` (automático)
- **Output Directory**: `.next` (automático)
- **Install Command**: `npm install` (automático)

### Paso 3: Configurar Variables de Entorno

Antes de hacer el deploy, configura las variables de entorno en Vercel:

1. En la configuración del proyecto, ve a **"Settings" > "Environment Variables"**
2. Agrega las siguientes variables:

```env
# Base de Datos (de Railway)
DATABASE_URL=tu-connection-string-de-railway

# JWT Secret (genera uno seguro)
JWT_SECRET=genera-una-clave-secreta-segura

# Google Calendar
GOOGLE_CLIENT_ID=tu-google-client-id
GOOGLE_CLIENT_SECRET=tu-google-client-secret
GOOGLE_REDIRECT_URI=https://tu-dominio.vercel.app/api/google-calendar/callback

# URL de la Aplicación (reemplaza con tu dominio de Vercel)
NEXT_PUBLIC_APP_URL=https://tu-dominio.vercel.app

# Email SMTP (opcional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_SECURE=false
SMTP_USER=tu-email@gmail.com
SMTP_PASS=tu-app-password

# Supabase (si lo usas)
NEXT_PUBLIC_SUPABASE_URL=https://tu-proyecto.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu-anon-key
SUPABASE_SERVICE_ROLE_KEY=tu-service-role-key
```

### Paso 4: Hacer el Deploy

1. Haz clic en **"Deploy"**
2. Vercel construirá y desplegará tu aplicación automáticamente
3. Espera a que termine el build (puede tardar 2-5 minutos)

### Paso 5: Ejecutar Migraciones en Producción

Después del primer deploy, necesitas ejecutar las migraciones:

**Opción A: Desde Vercel CLI**

```bash
# Instala Vercel CLI
npm i -g vercel

# Inicia sesión
vercel login

# Ejecuta migraciones
vercel env pull .env.local
npm run db:push
```

**Opción B: Desde Railway**

```bash
railway run npm run db:push
```

---

## 🔧 Configurar Google Calendar

### Paso 1: Actualizar OAuth Credentials

1. Ve a [Google Cloud Console](https://console.cloud.google.com/apis/credentials)
2. Selecciona tu proyecto OAuth
3. Edita las credenciales OAuth 2.0
4. Agrega a **"URIs de redireccionamiento autorizados"**:
   - `https://tu-dominio.vercel.app/api/google-calendar/callback`

### Paso 2: Actualizar Variables en Vercel

Actualiza `GOOGLE_REDIRECT_URI` en Vercel con tu dominio de producción.

---

## ✅ Verificar Deployment

### 1. Verificar que la aplicación carga

Visita `https://tu-dominio.vercel.app` y verifica que la página principal carga correctamente.

### 2. Verificar base de datos

1. Intenta registrarte en la aplicación
2. Si funciona, la base de datos está conectada correctamente

### 3. Verificar Google Calendar

1. Inicia sesión en el dashboard
2. Ve a Configuración > Google Calendar
3. Intenta conectar tu cuenta de Google
4. Verifica que la redirección funciona correctamente

### 4. Verificar emails (opcional)

1. Crea una cita de prueba
2. Verifica que recibes el email de notificación

---

## 🔄 Actualizaciones Futuras

Cada vez que hagas push a tu repositorio:

1. Vercel detectará los cambios automáticamente
2. Construirá y desplegará la nueva versión
3. Las migraciones de base de datos deben ejecutarse manualmente si hay cambios en el schema

### Ejecutar migraciones después de cambios en el schema:

```bash
# Desde Railway
railway run npm run db:push

# O desde tu máquina local con DATABASE_URL configurada
npm run db:push
```

---

## 🐛 Solución de Problemas

### Error: "Database connection failed"

- Verifica que `DATABASE_URL` esté correctamente configurada en Vercel
- Verifica que la base de datos en Railway esté activa
- Verifica que el firewall de Railway permita conexiones externas

### Error: "Prisma Client not generated"

Agrega un build script en `package.json`:

```json
{
  "scripts": {
    "postinstall": "prisma generate"
  }
}
```

### Error: "Google Calendar redirect_uri_mismatch"

- Verifica que el `GOOGLE_REDIRECT_URI` en Vercel coincida exactamente con el configurado en Google Cloud Console
- Asegúrate de usar `https://` en producción

### Error: "JWT_SECRET not set"

- Genera una clave secreta: `openssl rand -base64 32`
- Agrega `JWT_SECRET` a las variables de entorno en Vercel

---

## 📚 Recursos Adicionales

- [Documentación de Vercel](https://vercel.com/docs)
- [Documentación de Railway](https://docs.railway.app)
- [Documentación de Prisma](https://www.prisma.io/docs)
- [Documentación de Next.js](https://nextjs.org/docs)

---

## 🎉 ¡Listo!

Tu aplicación debería estar funcionando en producción. Si tienes problemas, revisa los logs en Vercel y Railway para más detalles.

