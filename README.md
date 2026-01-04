# AgendaAqui 📅

Sistema inteligente de automatización de agendas con integración WhatsApp. Gestiona tus citas de forma profesional, evita conflictos de horarios y automatiza confirmaciones.

## ✨ Características Principales

- 🎯 **Prevención de Conflictos**: Sistema inteligente que evita que se reserven fechas y horas ya ocupadas
- 📱 **Integración WhatsApp**: Recibe y confirma citas directamente desde WhatsApp
- 🌐 **Widget Embebible**: Integra tu agenda en cualquier página web con un simple código
- 📊 **Dashboard Completo**: Visualiza todas tus citas, estadísticas y gestiona tu negocio
- 🔔 **Notificaciones Inteligentes**: Alertas automáticas y recordatorios
- ⚙️ **Configuración Flexible**: Personaliza horarios, duración de citas y reglas de negocio

## 🚀 Inicio Rápido

### Instalación

```bash
# Instalar dependencias
npm install

# Ejecutar servidor de desarrollo
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en tu navegador.

### Estructura del Proyecto

```
app/
├── page.tsx              # Landing page principal
├── login/                # Página de inicio de sesión
├── register/             # Página de registro
├── plans/                # Página de selección de planes
├── dashboard/            # Dashboard del cliente
├── widget/               # Widget embebible para citas
└── api/
    ├── whatsapp/         # API para integración WhatsApp
    └── appointments/     # API para gestión de citas
```

## 📋 Funcionalidades

### 1. Landing Page
Página principal atractiva que muestra las características del sistema y permite a los usuarios registrarse.

### 2. Autenticación
- Sistema de registro e inicio de sesión
- Validación de formularios
- Gestión de sesiones

### 3. Planes y Suscripciones
- Plan Básico (Gratis): Hasta 50 citas por mes
- Plan Profesional: Citas ilimitadas con todas las características
- Plan Empresarial: Para equipos con funcionalidades avanzadas

### 4. Dashboard
- Vista de todas las citas
- Estadísticas en tiempo real
- Creación y gestión de citas
- Filtrado por fecha
- Prevención automática de conflictos de horarios

### 5. Integración WhatsApp
- Estructura preparada para conectar con WhatsApp Business API
- Envío automático de confirmaciones
- Recepción de reservas desde WhatsApp
- Recordatorios programados

### 6. Widget Embebible
- Componente reutilizable para integrar en cualquier sitio web
- Selección de fecha y hora
- Formulario de reserva
- Validación de disponibilidad en tiempo real

## 🎨 Diseño

El proyecto utiliza:
- **Tipografías Elegantes**: Inter (sans-serif) y Playfair Display (display)
- **Gradientes Modernos**: Paleta de colores indigo-purple-pink
- **Dark Mode**: Soporte completo para modo oscuro
- **Diseño Responsive**: Optimizado para todos los dispositivos

## 🔧 Tecnologías

- **Next.js 16**: Framework React con App Router
- **TypeScript**: Tipado estático
- **Tailwind CSS 4**: Estilos utilitarios
- **React 19**: Biblioteca UI
- **Supabase**: Base de datos PostgreSQL en la nube
- **Prisma**: ORM para gestión de base de datos
- **bcryptjs**: Hashing de contraseñas

## 🗄️ Base de Datos

Este proyecto usa **Supabase** (PostgreSQL) como base de datos. Para configurarla:

1. Crea un proyecto en [supabase.com](https://supabase.com)
2. Obtén las credenciales (URL, keys, connection string)
3. Configura las variables de entorno (ver [SETUP_SUPABASE.md](./SETUP_SUPABASE.md))
4. Ejecuta `npm run db:push` para crear las tablas

Consulta [SETUP_SUPABASE.md](./SETUP_SUPABASE.md) para instrucciones detalladas.

## 📝 Próximos Pasos

Para completar la implementación, necesitarás:

1. ✅ **Base de Datos**: Configurada con Supabase
2. ✅ **Autenticación Real**: Implementada con bcrypt y Prisma
3. **WhatsApp API**: Conectar con WhatsApp Business API (Twilio, MessageBird, etc.)
4. **Pagos**: Integrar sistema de pagos (Stripe, PayPal, etc.)
5. **Notificaciones**: Configurar servicio de notificaciones (SendGrid, Resend, etc.)
6. **Supabase Auth** (opcional): Migrar a autenticación de Supabase para funciones avanzadas

## 🚀 Despliegue

El proyecto está listo para desplegarse en Vercel:

```bash
npm run build
```

O simplemente conecta tu repositorio a Vercel para despliegue automático.

## 📄 Licencia

Este proyecto es privado y está destinado para uso comercial.

---

Desarrollado con ❤️ para automatizar y mejorar la gestión de citas.
