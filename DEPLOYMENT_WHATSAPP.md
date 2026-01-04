# 🚀 Deployment y WhatsApp - Guía Completa

## ⚠️ **IMPORTANTE: Limitaciones de Baileys con Serverless**

### ❌ **NO funciona con Vercel (Serverless)**

**¿Por qué?**
- Vercel usa funciones serverless que se ejecutan bajo demanda
- Baileys necesita una conexión WebSocket **persistente** (siempre activa)
- Los archivos de sesión (`.whatsapp-sessions/`) se pierden entre invocaciones
- No puede mantener un socket abierto permanentemente

**Resultado:** El bot de WhatsApp **NO funcionará** en Vercel con la configuración actual.

---

## ✅ **Opciones para Producción**

### 1. **Servidor Siempre Activo (Recomendado)**

Necesitas un servidor que esté corriendo **24/7** para mantener la conexión de WhatsApp.

#### **Opciones de Hosting:**

##### **a) Railway** ⭐ (Más fácil)
- **Precio:** ~$5-10/mes
- **Ventajas:**
  - Fácil de configurar
  - Soporta Node.js nativo
  - Persistencia de archivos
  - Auto-deploy desde GitHub
- **Pasos:**
  1. Conecta tu repositorio de GitHub
  2. Railway detecta Next.js automáticamente
  3. Configura variables de entorno
  4. Deploy automático

##### **b) Render**
- **Precio:** ~$7/mes (Web Service)
- **Ventajas:**
  - Similar a Railway
  - Persistencia de disco
  - Auto-deploy

##### **c) DigitalOcean App Platform**
- **Precio:** ~$5-12/mes
- **Ventajas:**
  - Muy confiable
  - Buena documentación

##### **d) VPS (DigitalOcean, Linode, etc.)**
- **Precio:** ~$5-10/mes
- **Ventajas:**
  - Control total
  - Más económico
- **Desventajas:**
  - Requiere más configuración
  - Necesitas mantener el servidor

---

### 2. **Arquitectura Híbrida (Recomendada para Escalar)**

**Frontend en Vercel + Backend de WhatsApp en servidor separado**

```
┌─────────────────┐
│   Vercel        │  → Frontend (Next.js)
│   (Serverless)  │  → API Routes (excepto WhatsApp)
└─────────────────┘
        │
        │ HTTP
        ▼
┌─────────────────┐
│   Railway       │  → Servicio de WhatsApp (Baileys)
│   (Always On)   │  → Mantiene conexión WebSocket
└─────────────────┘
        │
        │
┌─────────────────┐
│   Supabase      │  → Base de datos
│   (PostgreSQL)   │
└─────────────────┘
```

**Ventajas:**
- ✅ Frontend rápido en Vercel (CDN global)
- ✅ WhatsApp en servidor dedicado
- ✅ Escalable y eficiente
- ✅ Costos optimizados

**Implementación:**
1. Deploy frontend en Vercel
2. Crear servicio separado de WhatsApp en Railway
3. Comunicación vía API REST o WebSocket

---

### 3. **WhatsApp Business API Oficial** (Para producción seria)

**Si necesitas algo más robusto y escalable:**

- **Twilio WhatsApp API**
- **MessageBird**
- **360dialog**
- **Meta WhatsApp Business API**

**Ventajas:**
- ✅ Funciona con serverless (Vercel)
- ✅ Más confiable
- ✅ Mejor para múltiples usuarios
- ✅ Soporte oficial

**Desventajas:**
- ❌ Requiere suscripción/pago
- ❌ Más complejo de configurar

---

## 📋 **Configuración para Railway (Recomendado)**

### **1. Preparar el proyecto:**

```bash
# Asegúrate de que .whatsapp-sessions/ esté en .gitignore
# (Ya está configurado)
```

### **2. Variables de entorno en Railway:**

```
DATABASE_URL=tu_url_de_supabase
NEXT_PUBLIC_SUPABASE_URL=tu_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=tu_key
SUPABASE_SERVICE_ROLE_KEY=tu_service_key
GOOGLE_CLIENT_ID=tu_client_id
GOOGLE_CLIENT_SECRET=tu_client_secret
NODE_ENV=production
```

### **3. Build Command:**

```bash
npm run build
```

### **4. Start Command:**

```bash
npm start
```

### **5. Persistencia de sesiones:**

Railway mantiene el sistema de archivos entre reinicios, así que las sesiones de WhatsApp se guardarán correctamente.

---

## 🔄 **Alternativa: Separar Servicio de WhatsApp**

Si quieres mantener el frontend en Vercel pero WhatsApp en otro servidor:

### **Estructura:**

```
proyecto/
├── frontend/          → Deploy en Vercel
│   ├── app/
│   ├── lib/
│   └── ...
│
└── whatsapp-service/  → Deploy en Railway
    ├── server.ts      → Servidor Express con Baileys
    ├── lib/
    └── ...
```

### **Comunicación:**

El servicio de WhatsApp expone una API REST que el frontend llama:

```typescript
// Frontend llama a Railway
POST https://tu-whatsapp-service.railway.app/api/connect
POST https://tu-whatsapp-service.railway.app/api/send-message
```

---

## 🎯 **Recomendación Final**

### **Para empezar rápido:**
1. **Deploy completo en Railway** (frontend + WhatsApp)
2. **Supabase** para la base de datos
3. **Google Calendar** ya configurado

### **Para escalar:**
1. **Frontend en Vercel** (mejor performance global)
2. **Servicio de WhatsApp en Railway** (siempre activo)
3. **Supabase** para la base de datos

---

## ⚡ **Comandos Útiles**

### **Verificar que funciona localmente:**

```bash
npm run dev
# Abre http://localhost:3000
# Conecta WhatsApp
# Prueba enviando un mensaje
```

### **Deploy en Railway:**

1. Instala Railway CLI:
```bash
npm i -g @railway/cli
```

2. Login:
```bash
railway login
```

3. Inicializa proyecto:
```bash
railway init
```

4. Deploy:
```bash
railway up
```

---

## 📝 **Checklist antes de Deploy**

- [ ] Variables de entorno configuradas
- [ ] `.whatsapp-sessions/` en `.gitignore`
- [ ] Base de datos en Supabase configurada
- [ ] Google Calendar OAuth configurado
- [ ] Build funciona localmente (`npm run build`)
- [ ] Pruebas locales completadas

---

## 🆘 **Solución de Problemas**

### **"WhatsApp se desconecta constantemente"**
- Verifica que el servidor esté siempre activo
- Revisa los logs del servidor
- Asegúrate de que las sesiones se guarden correctamente

### **"No recibo mensajes"**
- Verifica que el servidor esté corriendo
- Revisa que la conexión esté activa
- Verifica los logs de Baileys

### **"QR code no aparece"**
- Verifica que el servidor tenga acceso al sistema de archivos
- Revisa permisos de escritura
- Verifica logs del servidor

---

## 💡 **Conclusión**

**NO puedes usar solo Vercel** para WhatsApp con Baileys. Necesitas:

1. ✅ **Servidor siempre activo** (Railway, Render, VPS)
2. ✅ **Supabase** para la base de datos (funciona perfecto)
3. ✅ **Google Calendar** (funciona con cualquier hosting)

**La mejor opción para empezar: Railway + Supabase**

