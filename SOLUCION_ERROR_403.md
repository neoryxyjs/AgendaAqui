# 🔒 Solución: Error 403 - Access Denied

## ⚠️ Problema

Estás viendo el error:
```
Error 403: access_denied
AgendaAqui no ha completado el proceso de verificación de Google
```

Esto significa que tu aplicación está en **modo de prueba** y solo los usuarios de prueba pueden acceder.

## ✅ Solución Rápida: Agregar Usuarios de Prueba

### Paso 1: Ir a Google Cloud Console

1. Ve a [Google Cloud Console](https://console.cloud.google.com)
2. Selecciona tu proyecto **"AgendaAqui"** (o el proyecto que estés usando)

### Paso 2: Configurar Usuarios de Prueba

1. Ve a **"APIs y servicios" > "Pantalla de consentimiento de OAuth"**
2. Haz clic en la pestaña **"Usuarios de prueba"** (o "Test users")
3. Haz clic en **"+ AGREGAR USUARIOS"** (o "+ ADD USERS")
4. Agrega tu email de Google: **neoryxy@gmail.com**
5. Puedes agregar más emails separados por comas si necesitas
6. Haz clic en **"AGREGAR"** (o "ADD")

### Paso 3: Verificar Configuración

Asegúrate de que:
- ✅ El tipo de usuario es **"Externo"** (para desarrollo)
- ✅ Tu email está en la lista de usuarios de prueba
- ✅ La pantalla de consentimiento está guardada

### Paso 4: Probar de Nuevo

1. Cierra completamente la ventana del navegador (o usa modo incógnito)
2. Ve a `/dashboard/settings` > pestaña "Google Calendar"
3. Haz clic en "Conectar Google Calendar"
4. Deberías poder autorizar con tu email **neoryxy@gmail.com**

## 🔄 Alternativa: Cambiar a Modo de Producción (No Recomendado para Desarrollo)

Si quieres que cualquier usuario pueda acceder (sin verificación de Google):

1. Ve a **"APIs y servicios" > "Pantalla de consentimiento de OAuth"**
2. Haz clic en **"PUBLICAR APLICACIÓN"** (o "PUBLISH APP")
3. ⚠️ **ADVERTENCIA**: Esto requiere completar la verificación de Google, que puede tardar semanas

**Para desarrollo, es mejor usar usuarios de prueba.**

## 📝 Notas Importantes

- **Usuarios de prueba**: Puedes agregar hasta 100 usuarios de prueba
- **Cada usuario debe autorizar manualmente** la primera vez
- **Los tokens se guardan**, así que solo necesitas autorizar una vez por usuario
- **Para producción**, necesitarás completar la verificación de Google

## ✅ Después de Agregar tu Email

Una vez que agregues **neoryxy@gmail.com** como usuario de prueba:

1. Espera 1-2 minutos (puede tardar en propagarse)
2. Intenta conectar Google Calendar de nuevo
3. Deberías poder autorizar sin problemas

## 🆘 Si Aún No Funciona

1. **Limpia la caché del navegador**:
   - Presiona `Ctrl+Shift+Delete`
   - Selecciona "Cookies y otros datos del sitio"
   - Haz clic en "Borrar datos"

2. **Usa una ventana de incógnito** para probar

3. **Verifica que el email sea exactamente el mismo** que usas para iniciar sesión en Google

4. **Espera unos minutos** después de agregar el usuario de prueba

