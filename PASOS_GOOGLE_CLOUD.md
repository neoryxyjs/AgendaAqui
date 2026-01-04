# 📋 Pasos en Google Cloud Console para AgendaAqui

## ✅ Paso 1: Habilitar Google Calendar API

1. En el menú lateral izquierdo, haz clic en **"Biblioteca"** (Library)
2. En el buscador, escribe: **"Google Calendar API"**
3. Haz clic en **"Google Calendar API"** en los resultados
4. Haz clic en el botón **"HABILITAR"** (Enable)
5. Espera a que se habilite (puede tardar unos segundos)

## ✅ Paso 2: Configurar Pantalla de Consentimiento

1. En el menú lateral izquierdo, haz clic en **"Pantalla de consentimiento..."** (OAuth consent screen)
2. Verifica que esté configurada:
   - **Tipo de usuario**: "Externo" (para desarrollo)
   - **Nombre de la aplicación**: "AgendaAqui"
   - **Correo electrónico de soporte**: Tu email
3. Haz clic en **"GUARDAR Y CONTINUAR"** hasta llegar a **"Usuarios de prueba"**

## ✅ Paso 3: Agregar Usuarios de Prueba

1. En la pestaña **"Usuarios de prueba"** (Test users)
2. Haz clic en **"+ AGREGAR USUARIOS"** (o "+ ADD USERS")
3. Agrega tu email: **neoryxy@gmail.com**
4. Puedes agregar más emails separados por comas si necesitas
5. Haz clic en **"AGREGAR"** (o "ADD")
6. Haz clic en **"GUARDAR Y CONTINUAR"** para completar

## ✅ Paso 4: Verificar Credenciales

1. En el menú lateral izquierdo, haz clic en **"Credenciales"** (Credentials)
2. Verifica que tengas un **"ID de cliente de OAuth 2.0"** creado
3. Si no existe, créalo:
   - Haz clic en **"+ CREAR CREDENCIALES" > "ID de cliente de OAuth 2.0"**
   - Tipo: **"Aplicación web"**
   - Nombre: **"AgendaAqui Web Client"**
   - **Orígenes autorizados**: `http://localhost:3000`
   - **URIs de redirección**: `http://localhost:3000/api/google-calendar/callback`
   - Haz clic en **"CREAR"**
4. Copia el **Client ID** y **Client Secret** y agrégalos a tu `.env.local`

## 🔍 Verificación Rápida

Después de completar estos pasos:

1. ✅ Google Calendar API está habilitada
2. ✅ Pantalla de consentimiento configurada
3. ✅ Tu email está en usuarios de prueba
4. ✅ Credenciales OAuth 2.0 creadas y configuradas

## 🚀 Probar de Nuevo

1. Espera 1-2 minutos después de agregar usuarios de prueba
2. Cierra la ventana del navegador o usa modo incógnito
3. Ve a `/dashboard/settings` > pestaña "Google Calendar"
4. Haz clic en "Conectar Google Calendar"
5. Deberías poder autorizar sin el error 403

