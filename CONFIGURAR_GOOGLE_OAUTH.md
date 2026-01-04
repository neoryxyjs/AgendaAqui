# 🔐 Configuración Correcta de Google OAuth para AgendaAqui

## ⚠️ Problema Actual

Si estás siendo redirigido a una pantalla de OAuth que muestra información de "otra tienda" o proyecto, significa que:

1. **Estás usando credenciales de otro proyecto** de Google Cloud Console
2. **La pantalla de consentimiento no está configurada** para este proyecto

## ✅ Solución: Configurar un Nuevo Proyecto

### Paso 1: Crear un Nuevo Proyecto en Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Haz clic en el selector de proyectos (arriba a la izquierda)
3. Haz clic en **"NUEVO PROYECTO"**
4. Nombre del proyecto: **"AgendaAqui"** (o el nombre que prefieras)
5. Haz clic en **"CREAR"**
6. Espera a que se cree y selecciónalo

### Paso 2: Habilitar Google Calendar API

1. En el menú lateral, ve a **"APIs y servicios" > "Biblioteca"**
2. Busca **"Google Calendar API"**
3. Haz clic en **"HABILITAR"**

### Paso 3: Configurar la Pantalla de Consentimiento de OAuth

1. Ve a **"APIs y servicios" > "Pantalla de consentimiento de OAuth"**
2. Selecciona **"Externo"** (para desarrollo) o **"Interno"** (si tienes Google Workspace)
3. Haz clic en **"CREAR"**
4. Completa la información:
   - **Nombre de la aplicación**: `AgendaAqui`
   - **Correo electrónico de soporte**: Tu email
   - **Logo de la aplicación**: (opcional, puedes subir uno después)
   - **Dominio de la aplicación**: `localhost` (para desarrollo)
   - **Correo electrónico del desarrollador**: Tu email
5. Haz clic en **"GUARDAR Y CONTINUAR"**
6. En **"Alcances"**, haz clic en **"AGREGAR O QUITAR ALCANCES"**
7. Busca y selecciona:
   - `https://www.googleapis.com/auth/calendar`
   - `https://www.googleapis.com/auth/calendar.events`
8. Haz clic en **"ACTUALIZAR"** y luego **"GUARDAR Y CONTINUAR"**
9. En **"Usuarios de prueba"**, agrega tu email de Google (si estás en modo "Externo")
10. Haz clic en **"GUARDAR Y CONTINUAR"** hasta completar

### Paso 4: Crear Credenciales OAuth 2.0

1. Ve a **"APIs y servicios" > "Credenciales"**
2. Haz clic en **"+ CREAR CREDENCIALES" > "ID de cliente de OAuth 2.0"**
3. Tipo de aplicación: **"Aplicación web"**
4. Nombre: **"AgendaAqui Web Client"**
5. **Orígenes autorizados de JavaScript**:
   - Agrega: `http://localhost:3000`
6. **URIs de redireccionamiento autorizados**:
   - Agrega: `http://localhost:3000/api/google-calendar/callback`
7. Haz clic en **"CREAR"**
8. **¡IMPORTANTE!** Copia:
   - **ID de cliente** (Client ID)
   - **Secreto de cliente** (Client Secret)

### Paso 5: Configurar Variables de Entorno

Abre tu archivo `.env.local` y agrega:

```env
# Google Calendar Configuration
GOOGLE_CLIENT_ID=tu_client_id_copiado_aqui
GOOGLE_CLIENT_SECRET=tu_client_secret_copiado_aqui
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google-calendar/callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

**⚠️ IMPORTANTE:**
- Reemplaza `tu_client_id_copiado_aqui` con el Client ID que copiaste
- Reemplaza `tu_client_secret_copiado_aqui` con el Client Secret que copiaste
- **NO** dejes espacios alrededor del `=`
- **NO** uses comillas (a menos que el valor las necesite)

### Paso 6: Reiniciar el Servidor

1. Detén el servidor (Ctrl+C en la terminal)
2. Reinícialo: `npm run dev`
3. Recarga la página de configuración
4. Intenta conectar Google Calendar de nuevo

## 🔍 Verificación

Después de configurar todo:

1. Ve a `/dashboard/settings` > pestaña "Google Calendar"
2. Haz clic en "Conectar Google Calendar"
3. Deberías ver la pantalla de consentimiento de Google con:
   - Nombre: **"AgendaAqui"**
   - Permisos solicitados: Calendario de Google
4. Autoriza la aplicación
5. Serás redirigido de vuelta y verás "Google Calendar Conectado" ✅

## ❌ Si Aún Ves Información de Otro Proyecto

1. **Verifica que estés usando las credenciales correctas**:
   - Asegúrate de que el Client ID en `.env.local` sea del proyecto "AgendaAqui"
   - No uses credenciales de otros proyectos

2. **Limpia la caché del navegador**:
   - Presiona `Ctrl+Shift+Delete`
   - Selecciona "Cookies y otros datos del sitio"
   - Haz clic en "Borrar datos"

3. **Usa una ventana de incógnito** para probar

4. **Verifica en Google Cloud Console**:
   - Asegúrate de estar en el proyecto correcto
   - Verifica que la pantalla de consentimiento esté configurada

## 📝 Notas

- Para producción, necesitarás agregar también tu dominio de producción en:
  - Orígenes autorizados de JavaScript
  - URIs de redireccionamiento autorizados
  - Dominio de la aplicación en la pantalla de consentimiento

