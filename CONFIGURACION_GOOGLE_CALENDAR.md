# 📅 Configuración de Google Calendar

## ✅ Pasos Completados

1. ✅ Variables de entorno agregadas a `.env.local`
2. ✅ Código actualizado para usar las variables correctamente

## 🔍 Verificación

Tu archivo `.env.local` debería tener:

```env
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://vtkargaoamxybttbloha.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_tz4XaBwcBI_F1pvVuM1qbg_8lutHtdq

# Database
DATABASE_URL=postgresql://postgres:028956310as@db.vtkargaoamxybttbloha.supabase.co:5432/postgres

# Google Calendar
GOOGLE_CLIENT_ID=tu_client_id_aqui
GOOGLE_CLIENT_SECRET=tu_client_secret_aqui
GOOGLE_REDIRECT_URI=http://localhost:3000/api/google-calendar/callback
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

## 🚀 Cómo Probar

1. **Reinicia el servidor de desarrollo** (importante para cargar las nuevas variables):
   ```bash
   # Detén el servidor (Ctrl+C) y reinícialo
   npm run dev
   ```

2. **Ve a Configuración**:
   - Abre `/dashboard/settings`
   - Ve a la pestaña "Google Calendar"
   - Haz clic en "Conectar Google Calendar"

3. **Autoriza la aplicación**:
   - Serás redirigido a Google
   - Selecciona la cuenta de Google que quieres usar
   - Autoriza los permisos de Calendar

4. **Verifica la conexión**:
   - Después de autorizar, serás redirigido de vuelta
   - Deberías ver "Google Calendar Conectado" en verde

## ✨ Funcionalidad

Una vez conectado:
- ✅ Cada nueva cita se creará automáticamente en tu Google Calendar
- ✅ Las citas aparecerán con el nombre del cliente y el servicio
- ✅ La duración se calculará automáticamente según el servicio
- ✅ Puedes ver/editar las citas directamente en Google Calendar

## 🔧 Solución de Problemas

### Error: "Google Calendar no está configurado"
- Verifica que las variables de entorno estén en `.env.local`
- Reinicia el servidor después de agregar las variables

### Error: "redirect_uri_mismatch"
- Verifica que el URI en Google Console sea exactamente: `http://localhost:3000/api/google-calendar/callback`
- Debe coincidir exactamente con `GOOGLE_REDIRECT_URI` en `.env.local`

### Error: "invalid_client"
- Verifica que `GOOGLE_CLIENT_ID` y `GOOGLE_CLIENT_SECRET` sean correctos
- Asegúrate de copiar los valores completos sin espacios

## 📝 Notas

- El `GOOGLE_REDIRECT_URI` debe coincidir exactamente con el configurado en Google Console
- Para producción, agrega también el dominio de producción en Google Console
- Los tokens se guardan encriptados en la base de datos

