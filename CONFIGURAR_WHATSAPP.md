# 💬 Configuración de WhatsApp

## 📋 Tipos de WhatsApp Soportados

### 1. WhatsApp Business API
Para empresas que necesitan integración oficial con WhatsApp Business API.

**Proveedores soportados:**
- **Twilio** (Recomendado para empezar)
- **MessageBird**
- **360dialog**
- **WhatsApp Business API directo** (Meta)

### 2. WhatsApp Normal
Para uso personal o pequeñas empresas usando WhatsApp Web.

**Opciones:**
- WhatsApp Web API
- Integraciones con servicios como Baileys, WWeb.js, etc.

## 🔧 Configuración por Proveedor

### Twilio (WhatsApp Business API)

1. **Crear cuenta en Twilio**
   - Ve a [Twilio Console](https://console.twilio.com)
   - Crea una cuenta o inicia sesión

2. **Configurar WhatsApp Sandbox**
   - Ve a "Messaging" > "Try it out" > "Send a WhatsApp message"
   - Sigue las instrucciones para conectar tu número
   - Obtén tu Account SID y Auth Token

3. **Configurar en AgendaAqui**
   - Tipo: `business`
   - Proveedor: `twilio`
   - Número de teléfono: Tu número de Twilio (formato: +56912345678)
   - Account SID: Tu Account SID de Twilio
   - API Key: Tu Auth Token de Twilio
   - Webhook URL: `https://tu-dominio.com/api/whatsapp/webhook`

### MessageBird

1. **Crear cuenta en MessageBird**
   - Ve a [MessageBird](https://www.messagebird.com)
   - Crea una cuenta

2. **Configurar WhatsApp**
   - Ve a "Channels" > "WhatsApp"
   - Configura tu número de WhatsApp Business
   - Obtén tu API Key

3. **Configurar en AgendaAqui**
   - Tipo: `business`
   - Proveedor: `messagebird`
   - Número de teléfono: Tu número de MessageBird
   - API Key: Tu API Key de MessageBird
   - Webhook URL: `https://tu-dominio.com/api/whatsapp/webhook`

### WhatsApp Business API (Meta Directo)

1. **Crear cuenta de negocio en Meta**
   - Ve a [Meta Business](https://business.facebook.com)
   - Crea una cuenta de negocio

2. **Configurar WhatsApp Business API**
   - Ve a "WhatsApp" > "API Setup"
   - Sigue el proceso de verificación
   - Obtén tu Business ID, Phone Number ID y Access Token

3. **Configurar en AgendaAqui**
   - Tipo: `business`
   - Proveedor: `meta`
   - Número de teléfono: Tu número verificado
   - Business ID: Tu Business ID
   - Phone Number ID: Tu Phone Number ID
   - Access Token: Tu Access Token temporal o permanente
   - Webhook URL: `https://tu-dominio.com/api/whatsapp/webhook`

### Baileys (WhatsApp Web) - ⭐ Recomendado

Baileys es una librería que permite conectarse a WhatsApp Web directamente, sin necesidad de APIs externas.

**Ventajas:**
- ✅ Gratis (no requiere suscripción)
- ✅ Fácil de configurar
- ✅ Funciona con tu número personal o Business
- ✅ Sin límites de mensajes (solo los de WhatsApp)

**Configuración:**

1. **En AgendaAqui:**
   - Tipo: `normal` o `business`
   - Proveedor: `baileys`
   - Número de teléfono: Tu número de WhatsApp (con código de país, ej: +56912345678)
   - No necesitas API Key ni credenciales adicionales

2. **Conectar:**
   - Haz clic en "Guardar Configuración"
   - Haz clic en "Conectar"
   - Aparecerá un QR code en la terminal del servidor
   - Escanea el QR code con tu WhatsApp (Menú > Dispositivos vinculados)
   - ¡Listo! Ya estás conectado

3. **Notas importantes:**
   - El QR code aparece en la terminal donde corre el servidor (`npm run dev`)
   - La sesión se guarda automáticamente, no necesitarás escanear el QR cada vez
   - Si desconectas, deberás escanear el QR de nuevo

### Otros Servicios de WhatsApp Web

1. **Usar servicio de WhatsApp Web**
   - Puedes usar otros servicios como WWeb.js, etc.
   - O configurar tu propio servidor

2. **Configurar en AgendaAqui**
   - Tipo: `normal`
   - Proveedor: `whatsapp_web`
   - Número de teléfono: Tu número de WhatsApp
   - API Key: Token de acceso al servicio
   - Webhook URL: URL donde recibirás los mensajes

## 📝 Campos de Configuración

### Campos Básicos
- **Número de teléfono**: Número con código de país (ej: +56912345678)
- **Tipo**: `business` o `normal`
- **Proveedor**: `twilio`, `messagebird`, `meta`, `whatsapp_web`, etc.

### Campos para WhatsApp Business API
- **API Key**: Token de autenticación
- **API Secret**: Secret adicional (si aplica)
- **Account SID**: Para Twilio
- **Business ID**: Para Meta WhatsApp Business API
- **Phone Number ID**: Para Meta WhatsApp Business API
- **Access Token**: Token de acceso

### Campos Opcionales
- **Webhook URL**: URL donde recibirás mensajes entrantes
- **Webhook Secret**: Secret para validar webhooks
- **Mensaje de bienvenida**: Mensaje personalizado cuando alguien escribe
- **Mensaje de confirmación**: Mensaje cuando se confirma una cita
- **Respuesta automática**: Activar/desactivar respuestas automáticas
- **Recordatorios**: Activar/desactivar recordatorios de citas

## 🚀 Pasos para Configurar

1. **Ve a Configuración**
   - Abre `/dashboard/settings`
   - Pestaña "WhatsApp"

2. **Selecciona el Tipo**
   - WhatsApp Business API (recomendado para empresas)
   - WhatsApp Normal (para uso personal)

3. **Configura según tu Proveedor**
   - Completa los campos según el proveedor que uses
   - Consulta la documentación específica arriba

4. **Configura Mensajes**
   - Personaliza mensajes de bienvenida
   - Personaliza mensajes de confirmación
   - Activa/desactiva respuestas automáticas

5. **Activa WhatsApp**
   - Haz clic en "Guardar y Activar"
   - Verifica que la conexión funcione

## 🔗 Webhooks

Para recibir mensajes entrantes, necesitas configurar un webhook:

1. **URL del Webhook**: `https://tu-dominio.com/api/whatsapp/webhook`
2. **Configurar en tu proveedor**:
   - Twilio: Ve a "Messaging" > "Settings" > "WhatsApp Sandbox Settings" > "Webhook URL"
   - MessageBird: Ve a "Channels" > "WhatsApp" > "Webhooks"
   - Meta: Ve a "WhatsApp" > "Configuration" > "Webhooks"

## ✅ Verificación

Después de configurar:

1. Envía un mensaje de prueba a tu número de WhatsApp
2. Verifica que recibas la respuesta automática
3. Prueba agendar una cita desde WhatsApp
4. Verifica que se cree en el dashboard

## 🆘 Solución de Problemas

### No recibo mensajes
- Verifica que el webhook esté configurado correctamente
- Verifica que la URL del webhook sea accesible públicamente
- Revisa los logs del servidor

### Error de autenticación
- Verifica que las credenciales (API Key, tokens) sean correctas
- Asegúrate de que no hayan expirado
- Revisa la documentación de tu proveedor

### No se crean citas desde WhatsApp
- Verifica que el bot esté activo
- Revisa que los servicios estén configurados
- Verifica los horarios de trabajo

## 📚 Recursos

- [Twilio WhatsApp Documentation](https://www.twilio.com/docs/whatsapp)
- [MessageBird WhatsApp API](https://developers.messagebird.com/api/whatsapp)
- [Meta WhatsApp Business API](https://developers.facebook.com/docs/whatsapp)
- [Baileys (WhatsApp Web)](https://github.com/WhiskeySockets/Baileys)

