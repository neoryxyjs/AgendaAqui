"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import QRCode from "qrcode";

interface Service {
  id: string;
  name: string;
  description: string | null;
  duration: number;
  price: number | null;
  isActive: boolean;
}

interface BusinessHours {
  monday: string | null;
  tuesday: string | null;
  wednesday: string | null;
  thursday: string | null;
  friday: string | null;
  saturday: string | null;
  sunday: string | null;
  bufferTime?: number;
}

interface LunchBreak {
  startTime: string;
  endTime: string;
  isActive: boolean;
}

interface User {
  id: string;
  email: string;
  name: string;
  plan: string;
}

interface GoogleCalendarConfig {
  googleEmail?: string | null;
  googleName?: string | null;
  id: string;
  calendarId: string | null;
  isActive: boolean;
  syncEnabled: boolean;
  createdAt: string;
  updatedAt: string;
}

// Componente para mostrar el QR code como imagen
function QRCodeImage({ qrString }: { qrString: string }) {
  const [qrImage, setQrImage] = useState<string | null>(null);

  useEffect(() => {
    QRCode.toDataURL(qrString)
      .then((url) => {
        setQrImage(url);
      })
      .catch((err) => {
        console.error("Error generando QR code:", err);
        // Si falla, mostrar el string como fallback
        setQrImage(null);
      });
  }, [qrString]);

  if (qrImage) {
    // eslint-disable-next-line @next/next/no-img-element
    return <img src={qrImage} alt="QR Code" className="w-64 h-64" />;
  }

  // Fallback: mostrar el string del QR
  return (
    <pre className="text-xs font-mono whitespace-pre-wrap break-all bg-gray-100 p-2 rounded max-w-full overflow-auto">
      {qrString}
    </pre>
  );
}

export default function SettingsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [activeTab, setActiveTab] = useState<"services" | "hours" | "lunch" | "calendar" | "whatsapp" | "notifications">("services");
  const [notificationSettings, setNotificationSettings] = useState({
    emailNotifications: true,
    ownerNewAppointment: true,
    ownerCancellation: true,
    clientReminder: true,
    reminderDaysBefore: 1,
    reminderHoursBefore: 2,
  });

  // Services state
  const [services, setServices] = useState<Service[]>([]);
  const [showServiceForm, setShowServiceForm] = useState(false);
  const [editingService, setEditingService] = useState<Service | null>(null);
  const [serviceForm, setServiceForm] = useState({
    name: "",
    description: "",
    duration: 30,
    price: "",
  });

  // Business Hours state
  const [businessHours, setBusinessHours] = useState<BusinessHours>({
    monday: "09:00-18:00",
    tuesday: "09:00-18:00",
    wednesday: "09:00-18:00",
    thursday: "09:00-18:00",
    friday: "09:00-18:00",
    saturday: null,
    sunday: null,
    bufferTime: 0,
  });

  // Lunch Break state
  const [lunchBreak, setLunchBreak] = useState<LunchBreak>({
    startTime: "13:00",
    endTime: "14:00",
    isActive: true,
  });

  // Google Calendar state
  const [googleCalendar, setGoogleCalendar] = useState<GoogleCalendarConfig | null>(null);
  const [googleCalendarConfigured, setGoogleCalendarConfigured] = useState<boolean>(true);
  const [needsRestart, setNeedsRestart] = useState<boolean>(false);
  
  // WhatsApp state
  interface WhatsAppConfig {
    id: string;
    phoneNumber: string;
    type: string;
    provider: string | null;
    isActive: boolean;
    autoReply: boolean;
    reminderEnabled: boolean;
  }
  const [whatsappConfig, setWhatsappConfig] = useState<WhatsAppConfig | null>(null);
  const [whatsappForm, setWhatsappForm] = useState({
    phoneNumber: "",
    type: "business",
    provider: "",
    apiKey: "",
    apiSecret: "",
    accountSid: "",
    businessId: "",
    phoneNumberId: "",
    accessToken: "",
    webhookUrl: "",
    autoReply: true,
    welcomeMessage: "",
    confirmationMessage: "",
    reminderEnabled: true,
  });
  
  const [loading, setLoading] = useState(false);
  const [qrCode, setQrCode] = useState<string | null>(null);
  const [checkingQR, setCheckingQR] = useState(false);

  const loadData = useCallback(async (userId: string) => {
    try {
      // Load services
      const servicesRes = await fetch(`/api/services?userId=${userId}`);
      const servicesData = await servicesRes.json();
      if (servicesData.services) {
        setServices(servicesData.services);
      }

      // Load business hours
      const hoursRes = await fetch(`/api/business-hours?userId=${userId}`);
      const hoursData = await hoursRes.json();
      if (hoursData.businessHours) {
        setBusinessHours(hoursData.businessHours);
      }

      // Load lunch break
      const lunchRes = await fetch(`/api/lunch-break?userId=${userId}`);
      const lunchData = await lunchRes.json();
      if (lunchData.lunchBreak) {
        setLunchBreak(lunchData.lunchBreak);
      }

      // Load Google Calendar
      const calendarRes = await fetch(`/api/google-calendar?userId=${userId}`);
      const calendarData = await calendarRes.json();
      console.log("Google Calendar response:", calendarData);
      if (calendarData.config) {
        setGoogleCalendar(calendarData.config);
        console.log("Google Calendar config set:", calendarData.config);
      } else {
        console.log("No Google Calendar config found");
        setGoogleCalendar(null);
      }
      if (calendarData.isConfigured !== undefined) {
        setGoogleCalendarConfigured(calendarData.isConfigured);
      }
      if (calendarData.needsRestart !== undefined) {
        setNeedsRestart(calendarData.needsRestart);
      }

      // Load WhatsApp config
      const whatsappRes = await fetch(`/api/whatsapp-config?userId=${userId}`);
      const whatsappData = await whatsappRes.json();
      if (whatsappData.config) {
        setWhatsappConfig(whatsappData.config);
        setWhatsappForm({
          phoneNumber: whatsappData.config.phoneNumber || "",
          type: whatsappData.config.type || "business",
          provider: whatsappData.config.provider || "",
          apiKey: "",
          apiSecret: "",
          accountSid: "",
          businessId: "",
          phoneNumberId: "",
          accessToken: "",
          webhookUrl: "",
          autoReply: whatsappData.config.autoReply !== false,
          welcomeMessage: whatsappData.config.welcomeMessage || "",
          confirmationMessage: whatsappData.config.confirmationMessage || "",
          reminderEnabled: whatsappData.config.reminderEnabled !== false,
        });
      }

      // Load notification settings
      const notificationsRes = await fetch(`/api/notification-settings?userId=${userId}`);
      const notificationsData = await notificationsRes.json();
      if (notificationsData.settings) {
        setNotificationSettings(notificationsData.settings);
      }
    } catch (error) {
      console.error("Error loading data:", error);
    }
  }, []);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/login");
      return;
    }
    const parsedUser = JSON.parse(userData);
    setUser(parsedUser);
    loadData(parsedUser.id);
  }, [router, loadData]);

  const handleServiceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const url = editingService
        ? `/api/services`
        : `/api/services`;
      const method = editingService ? "PATCH" : "POST";

      const response = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...(editingService && { id: editingService.id }),
          name: serviceForm.name,
          description: serviceForm.description || null,
          duration: parseInt(serviceForm.duration.toString()),
          price: serviceForm.price ? parseFloat(serviceForm.price) : null,
          userId: user.id,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || "Error al guardar el servicio");
        return;
      }
      
      const data = await response.json();
      
      if (data.success || data.service) {
        // Recargar datos
        await loadData(user.id);
        setShowServiceForm(false);
        setEditingService(null);
        setServiceForm({ name: "", description: "", duration: 30, price: "" });
        
        // Notificar a otras pestañas que los servicios se actualizaron
        localStorage.setItem('services_updated', Date.now().toString());
        window.dispatchEvent(new Event('servicesUpdated'));
        
        alert(editingService ? "Servicio actualizado exitosamente" : "Servicio creado exitosamente");
      } else {
        alert("Error: No se recibió confirmación del servidor");
      }
    } catch (error) {
      console.error("Error saving service:", error);
      alert("Error al guardar el servicio. Por favor, intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleDeleteService = async (id: string) => {
    if (!user || !confirm("¿Estás seguro de eliminar este servicio?")) return;

    try {
      const response = await fetch(`/api/services?id=${id}&userId=${user.id}`, {
        method: "DELETE",
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || "Error al eliminar el servicio");
        return;
      }

      const data = await response.json();
      if (data.success) {
        await loadData(user.id);
        // Notificar actualización
        localStorage.setItem('services_updated', Date.now().toString());
        window.dispatchEvent(new Event('servicesUpdated'));
        alert("Servicio eliminado exitosamente");
      }
    } catch (error) {
      console.error("Error deleting service:", error);
      alert("Error al eliminar el servicio. Por favor, intenta de nuevo.");
    }
  };

  const handleEditService = (service: Service) => {
    setEditingService(service);
    setServiceForm({
      name: service.name,
      description: service.description || "",
      duration: service.duration,
      price: service.price?.toString() || "",
    });
    setShowServiceForm(true);
  };

  const handleSaveBusinessHours = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await fetch("/api/business-hours", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          ...businessHours,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        alert(data.error || "Error al guardar los horarios");
        return;
      }
      
      if (data.success) {
        alert("Horarios guardados exitosamente");
      }
    } catch (error) {
      console.error("Error saving business hours:", error);
      alert("Error al guardar los horarios. Por favor, intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleSaveLunchBreak = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await fetch("/api/lunch-break", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          ...lunchBreak,
        }),
      });

      const data = await response.json();
      
      if (!response.ok) {
        alert(data.error || "Error al guardar la configuración de colación");
        return;
      }
      
      if (data.success) {
        alert("Configuración de colación guardada exitosamente");
      }
    } catch (error) {
      console.error("Error saving lunch break:", error);
      alert("Error al guardar la configuración. Por favor, intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleConnectGoogleCalendar = async () => {
    if (!user) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/google-calendar?userId=${user.id}`, {
        method: "PUT",
      });

      const data = await response.json();
      
      if (!response.ok) {
        if (data.needsConfig) {
          const message = needsRestart
            ? "⚠️ Variables de entorno configuradas, pero el servidor necesita reiniciarse.\n\n" +
              "Por favor:\n" +
              "1. Detén el servidor (Ctrl+C en la terminal)\n" +
              "2. Reinícialo con: npm run dev\n" +
              "3. Vuelve a intentar conectar Google Calendar"
            : "Google Calendar no está configurado.\n\n" +
              "Para usar Google Calendar, necesitas:\n" +
              "1. Crear un proyecto en Google Cloud Console\n" +
              "2. Habilitar Google Calendar API\n" +
              "3. Crear credenciales OAuth 2.0\n" +
              "4. Agregar las variables de entorno en .env.local:\n" +
              "   - GOOGLE_CLIENT_ID\n" +
              "   - GOOGLE_CLIENT_SECRET\n" +
              "   - GOOGLE_REDIRECT_URI (opcional)\n" +
              "   - NEXT_PUBLIC_APP_URL\n\n" +
              "5. Reiniciar el servidor después de agregar las variables";
          alert(message);
        } else {
          alert(data.error || "Error al conectar Google Calendar");
        }
        return;
      }
      
      if (data.authUrl) {
        window.location.href = data.authUrl;
      } else {
        alert("No se recibió la URL de autorización");
      }
    } catch (error) {
      console.error("Error connecting Google Calendar:", error);
      alert("Error al conectar Google Calendar. Por favor, intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleDisconnectGoogleCalendar = async () => {
    if (!user) return;

    const confirmDisconnect = confirm(
      "¿Estás seguro de que quieres desconectar Google Calendar?\n\n" +
      "Esto detendrá la sincronización automática de citas."
    );

    if (!confirmDisconnect) return;

    setLoading(true);
    try {
      const response = await fetch(`/api/google-calendar?userId=${user.id}`, {
        method: "DELETE",
      });

      const data = await response.json();
      
      if (!response.ok) {
        alert(data.error || "Error al desconectar Google Calendar");
        return;
      }

      // Recargar datos para actualizar la UI
      await loadData(user.id);
      alert("✅ Google Calendar desconectado exitosamente");
    } catch (error) {
      console.error("Error disconnecting Google Calendar:", error);
      alert("Error al desconectar Google Calendar. Por favor, intenta de nuevo.");
    } finally {
      setLoading(false);
    }
  };

  const handleToggleService = async (service: Service) => {
    if (!user) return;

    try {
      const response = await fetch("/api/services", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: service.id,
          userId: user.id,
          isActive: !service.isActive,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        alert(errorData.error || "Error al actualizar el servicio");
        return;
      }

      const data = await response.json();
      if (data.success) {
        await loadData(user.id);
        // Notificar actualización
        localStorage.setItem('services_updated', Date.now().toString());
        window.dispatchEvent(new Event('servicesUpdated'));
      }
    } catch (error) {
      console.error("Error toggling service:", error);
      alert("Error al actualizar el servicio. Por favor, intenta de nuevo.");
    }
  };

  if (!user) return null;

  const dayNames = [
    { key: "monday", label: "Lunes" },
    { key: "tuesday", label: "Martes" },
    { key: "wednesday", label: "Miércoles" },
    { key: "thursday", label: "Jueves" },
    { key: "friday", label: "Viernes" },
    { key: "saturday", label: "Sábado" },
    { key: "sunday", label: "Domingo" },
  ] as const;

  return (
    <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      {/* Navigation */}
      <nav className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/dashboard" className="text-2xl font-display font-bold bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
              AgendaAqui
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard"
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Ver Citas
              </Link>
              <span className="text-gray-700 dark:text-gray-300">{user.name || user.email}</span>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-8">
          Configuración del Negocio
        </h1>

        {/* Tabs */}
        <div className="mb-6 border-b border-gray-200 dark:border-gray-700">
          <div className="flex space-x-8">
            {[
              { id: "services", label: "Servicios", icon: "📋" },
              { id: "hours", label: "Horarios", icon: "🕐" },
              { id: "lunch", label: "Colación", icon: "🍽️" },
              { id: "calendar", label: "Google Calendar", icon: "📅" },
              { id: "whatsapp", label: "WhatsApp", icon: "💬" },
              { id: "notifications", label: "Notificaciones", icon: "🔔" },
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as "services" | "hours" | "lunch" | "calendar" | "whatsapp" | "notifications")}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? "border-indigo-500 text-indigo-600 dark:text-indigo-400"
                    : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300"
                }`}
              >
                <span className="mr-2">{tab.icon}</span>
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Services Tab */}
        {activeTab === "services" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                Servicios
              </h2>
              <button
                onClick={() => {
                  setEditingService(null);
                  setServiceForm({ name: "", description: "", duration: 30, price: "" });
                  setShowServiceForm(true);
                }}
                className="px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all"
              >
                + Nuevo Servicio
              </button>
            </div>

            {showServiceForm && (
              <form onSubmit={handleServiceSubmit} className="mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <h3 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                  {editingService ? "Editar Servicio" : "Nuevo Servicio"}
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Nombre del Servicio *
                    </label>
                    <input
                      type="text"
                      required
                      value={serviceForm.name}
                      onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="Ej: Corte de pelo"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Duración (minutos) *
                    </label>
                    <select
                      required
                      value={serviceForm.duration}
                      onChange={(e) => setServiceForm({ ...serviceForm, duration: parseInt(e.target.value) })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                    >
                      <option value={15}>15 minutos</option>
                      <option value={30}>30 minutos</option>
                      <option value={45}>45 minutos</option>
                      <option value={60}>1 hora</option>
                      <option value={90}>1.5 horas</option>
                      <option value={120}>2 horas</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Precio (opcional)
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={serviceForm.price}
                      onChange={(e) => setServiceForm({ ...serviceForm, price: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      placeholder="Ej: 15000"
                    />
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Descripción (opcional)
                    </label>
                    <textarea
                      value={serviceForm.description}
                      onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-800 text-gray-900 dark:text-white"
                      rows={3}
                      placeholder="Descripción del servicio..."
                    />
                  </div>
                </div>
                <div className="flex gap-4 mt-4">
                  <button
                    type="submit"
                    disabled={loading}
                    className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
                  >
                    {loading ? "Guardando..." : editingService ? "Actualizar" : "Crear"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowServiceForm(false);
                      setEditingService(null);
                      setServiceForm({ name: "", description: "", duration: 30, price: "" });
                    }}
                    className="px-6 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                  >
                    Cancelar
                  </button>
                </div>
              </form>
            )}

            <div className="space-y-4">
              {services.length === 0 ? (
                <p className="text-gray-500 dark:text-gray-400 text-center py-8">
                  No hay servicios configurados. Crea tu primer servicio.
                </p>
              ) : (
                services.map((service) => (
                  <div
                    key={service.id}
                    className="flex items-center justify-between p-4 border border-gray-200 dark:border-gray-700 rounded-lg"
                  >
                    <div className="flex-1">
                      <div className="flex items-center gap-3">
                        <h3 className="font-semibold text-gray-900 dark:text-white">{service.name}</h3>
                        <span
                          className={`px-2 py-1 rounded text-xs font-medium ${
                            service.isActive
                              ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                              : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                          }`}
                        >
                          {service.isActive ? "Activo" : "Inactivo"}
                        </span>
                      </div>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Duración: {service.duration} minutos
                        {service.price && ` • Precio: $${service.price.toLocaleString()}`}
                      </p>
                      {service.description && (
                        <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">{service.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleToggleService(service)}
                        className={`px-3 py-1 rounded text-sm font-medium ${
                          service.isActive
                            ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                            : "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                        }`}
                      >
                        {service.isActive ? "Desactivar" : "Activar"}
                      </button>
                      <button
                        onClick={() => handleEditService(service)}
                        className="px-3 py-1 bg-indigo-100 text-indigo-800 dark:bg-indigo-900/30 dark:text-indigo-400 rounded text-sm font-medium hover:bg-indigo-200 dark:hover:bg-indigo-900/50"
                      >
                        Editar
                      </button>
                      <button
                        onClick={() => handleDeleteService(service.id)}
                        className="px-3 py-1 bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400 rounded text-sm font-medium hover:bg-red-200 dark:hover:bg-red-900/50"
                      >
                        Eliminar
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Business Hours Tab */}
        {activeTab === "hours" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
              Horarios de Trabajo
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Configura los horarios de atención para cada día de la semana. Deja vacío si el negocio está cerrado ese día.
            </p>

            <div className="space-y-4">
              {dayNames.map((day) => (
                <div key={day.key} className="flex items-center gap-4">
                  <label className="w-24 text-sm font-medium text-gray-700 dark:text-gray-300">
                    {day.label}
                  </label>
                  <input
                    type="text"
                    value={businessHours[day.key] || ""}
                    onChange={(e) =>
                      setBusinessHours({ ...businessHours, [day.key]: e.target.value || null })
                    }
                    placeholder="09:00-18:00"
                    pattern="\d{2}:\d{2}-\d{2}:\d{2}"
                    className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                  <button
                    onClick={() => setBusinessHours({ ...businessHours, [day.key]: null })}
                    className="px-4 py-2 text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400"
                  >
                    Cerrado
                  </button>
                </div>
              ))}
            </div>

            {/* Buffer Time Configuration */}
            <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                ⏱️ Tiempo de Buffer entre Citas (minutos)
              </label>
              <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
                Tiempo de espera entre citas consecutivas. Útil para limpieza, preparación, etc.
              </p>
              <input
                type="number"
                min="0"
                max="60"
                step="5"
                value={businessHours.bufferTime || 0}
                onChange={(e) =>
                  setBusinessHours({ ...businessHours, bufferTime: parseInt(e.target.value) || 0 })
                }
                className="w-32 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              />
              <span className="ml-2 text-sm text-gray-600 dark:text-gray-400">minutos</span>
            </div>

            <div className="mt-6">
              <button
                onClick={handleSaveBusinessHours}
                disabled={loading}
                className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
              >
                {loading ? "Guardando..." : "Guardar Horarios"}
              </button>
            </div>
          </div>
        )}

        {/* Lunch Break Tab */}
        {activeTab === "lunch" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
              Horario de Colación
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Configura el horario de colación. Este tiempo se bloqueará automáticamente y no se podrán agendar citas.
            </p>

            <div className="space-y-4 max-w-md">
              <div className="flex items-center gap-4">
                <label className="w-32 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Hora Inicio
                </label>
                <input
                  type="time"
                  value={lunchBreak.startTime}
                  onChange={(e) => setLunchBreak({ ...lunchBreak, startTime: e.target.value })}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Hora Fin
                </label>
                <input
                  type="time"
                  value={lunchBreak.endTime}
                  onChange={(e) => setLunchBreak({ ...lunchBreak, endTime: e.target.value })}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="flex items-center gap-4">
                <label className="w-32 text-sm font-medium text-gray-700 dark:text-gray-300">
                  Activar Colación
                </label>
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={lunchBreak.isActive}
                    onChange={(e) => setLunchBreak({ ...lunchBreak, isActive: e.target.checked })}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                </label>
              </div>
            </div>

            <div className="mt-6">
              <button
                onClick={handleSaveLunchBreak}
                disabled={loading}
                className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
              >
                {loading ? "Guardando..." : "Guardar Configuración"}
              </button>
            </div>
          </div>
        )}

        {/* Google Calendar Tab */}
        {activeTab === "calendar" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
              Google Calendar
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Conecta tu Google Calendar para que las citas se sincronicen automáticamente. Cada nueva cita aparecerá en tu calendario.
            </p>

            {!googleCalendarConfigured && (
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800 mb-6">
                <div className="flex items-start gap-3">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <h3 className="font-semibold text-yellow-800 dark:text-yellow-400 mb-2">
                      Configuración Requerida
                    </h3>
                    {needsRestart ? (
                      <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                        Las variables de entorno están configuradas, pero necesitas <strong>reiniciar el servidor</strong> para que se carguen.
                        <br />
                        <span className="mt-2 block">Detén el servidor (Ctrl+C) y ejecuta: <code className="bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded">npm run dev</code></span>
                      </p>
                    ) : (
                      <p className="text-yellow-700 dark:text-yellow-300 text-sm">
                        Necesitas configurar las variables de entorno en <code className="bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded">.env.local</code>:
                        <br />
                        <span className="mt-2 block">- GOOGLE_CLIENT_ID</span>
                        <span className="block">- GOOGLE_CLIENT_SECRET</span>
                        <span className="block">- GOOGLE_REDIRECT_URI (opcional)</span>
                        <span className="block">- NEXT_PUBLIC_APP_URL</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            )}

            {googleCalendar?.isActive ? (
              <div className="p-6 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">✅</span>
                  <div className="flex-1">
                    <h3 className="text-lg font-semibold text-green-800 dark:text-green-400">
                      Google Calendar Conectado
                    </h3>
                    {googleCalendar.googleEmail ? (
                      <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                        📧 Conectado como: <strong>{googleCalendar.googleEmail}</strong>
                        {googleCalendar.googleName && ` (${googleCalendar.googleName})`}
                      </p>
                    ) : (
                      <div className="mt-2">
                        <p className="text-sm text-yellow-700 dark:text-yellow-400 mb-2">
                          No se detectó el email. Haz clic para actualizar:
                        </p>
                        <button
                          onClick={async () => {
                            if (!user) return;
                            setLoading(true);
                            try {
                              const response = await fetch(`/api/google-calendar/refresh-user-info?userId=${user.id}`, {
                                method: "POST",
                              });
                              const data = await response.json();
                              if (response.ok) {
                                await loadData(user.id);
                                alert("✅ Información actualizada correctamente");
                              } else {
                                alert(data.error || "Error al actualizar información");
                              }
                            } catch (error) {
                              console.error("Error refreshing user info:", error);
                              alert("Error al actualizar información");
                            } finally {
                              setLoading(false);
                            }
                          }}
                          disabled={loading}
                          className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-semibold hover:bg-blue-700 transition-all disabled:opacity-50"
                        >
                          {loading ? "Actualizando..." : "Actualizar Email"}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
                <p className="text-green-700 dark:text-green-300 mb-4">
                  Tu calendario está sincronizado. Las nuevas citas se crearán automáticamente en Google Calendar.
                </p>
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={googleCalendar.syncEnabled}
                      onChange={async (e) => {
                        const response = await fetch("/api/google-calendar", {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({
                            userId: user.id,
                            syncEnabled: e.target.checked,
                          }),
                        });
                        if (response.ok) {
                          await loadData(user.id);
                        }
                      }}
                      className="rounded"
                    />
                    <span className="text-sm text-green-700 dark:text-green-300">
                      Sincronización automática
                    </span>
                  </label>
                  <button
                    onClick={handleDisconnectGoogleCalendar}
                    disabled={loading}
                    className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 transition-all disabled:opacity-50 flex items-center gap-2"
                    title="Desconectar Google Calendar"
                  >
                    <span>🔌</span>
                    Desconectar
                  </button>
                </div>
              </div>
            ) : googleCalendar ? (
              <div className="p-6 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <div className="flex items-center gap-3 mb-4">
                  <span className="text-2xl">⚠️</span>
                  <div>
                    <h3 className="text-lg font-semibold text-yellow-800 dark:text-yellow-400">
                      Google Calendar Desconectado
                    </h3>
                    <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                      La conexión está inactiva. Haz clic en el botón para reconectar.
                    </p>
                  </div>
                </div>
                <button
                  onClick={handleConnectGoogleCalendar}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center gap-2"
                >
                  <span>📅</span>
                  Reconectar Google Calendar
                </button>
              </div>
            ) : (
              <div className="p-6 bg-gray-50 dark:bg-gray-700 rounded-lg border border-gray-200 dark:border-gray-600">
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Conecta tu cuenta de Google para sincronizar las citas automáticamente.
                </p>
                <button
                  onClick={handleConnectGoogleCalendar}
                  disabled={loading}
                  className="px-6 py-3 bg-blue-600 text-white rounded-lg font-semibold hover:bg-blue-700 transition-all flex items-center gap-2 disabled:opacity-50"
                >
                  <span>📅</span>
                  {loading ? "Conectando..." : "Conectar Google Calendar"}
                </button>
              </div>
            )}
          </div>
        )}

        {/* WhatsApp Tab */}
        {activeTab === "whatsapp" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
              Configuración de WhatsApp
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Configura WhatsApp Business API o WhatsApp normal para recibir y confirmar citas automáticamente.
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!user) return;

                // Validar número de teléfono
                if (!whatsappForm.phoneNumber) {
                  alert("Por favor, ingresa un número de teléfono");
                  return;
                }

                if (!whatsappForm.phoneNumber.startsWith('+')) {
                  alert("El número de teléfono debe incluir el código de país (ej: +56912345678)");
                  return;
                }

                setLoading(true);
                try {
                  const response = await fetch("/api/whatsapp-config", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      userId: user.id,
                      phoneNumber: whatsappForm.phoneNumber,
                      type: whatsappForm.type,
                      provider: whatsappForm.provider || null,
                      apiKey: whatsappForm.apiKey || null,
                      apiSecret: whatsappForm.apiSecret || null,
                      accountSid: whatsappForm.accountSid || null,
                      businessId: whatsappForm.businessId || null,
                      phoneNumberId: whatsappForm.phoneNumberId || null,
                      accessToken: whatsappForm.accessToken || null,
                      webhookUrl: whatsappForm.webhookUrl || null,
                      webhookSecret: null, // No se usa en el formulario por ahora
                      autoReply: whatsappForm.autoReply,
                      welcomeMessage: whatsappForm.welcomeMessage || null,
                      confirmationMessage: whatsappForm.confirmationMessage || null,
                      reminderEnabled: whatsappForm.reminderEnabled,
                    }),
                  });

                  const data = await response.json();
                  if (response.ok) {
                    await loadData(user.id);
                    alert("✅ Configuración de WhatsApp guardada exitosamente");
                  } else {
                    console.error("Error response:", data);
                    const errorMsg = data.error || "Error al guardar la configuración";
                    const details = data.details ? `\n\nDetalles: ${data.details}` : "";
                    const code = data.code ? `\n\nCódigo: ${data.code}` : "";
                    alert(errorMsg + details + code);
                  }
                } catch (error) {
                  console.error("Error saving WhatsApp config:", error);
                  alert("Error al guardar la configuración. Por favor, revisa la consola para más detalles.");
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-6"
            >
              {/* Tipo de WhatsApp */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Tipo de WhatsApp *
                </label>
                <select
                  value={whatsappForm.type}
                  onChange={(e) => setWhatsappForm({ ...whatsappForm, type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="business">WhatsApp Business API</option>
                  <option value="normal">WhatsApp Normal</option>
                </select>
              </div>

              {/* Número de teléfono */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Número de Teléfono * (con código de país, ej: +56912345678)
                </label>
                <input
                  type="tel"
                  required
                  value={whatsappForm.phoneNumber}
                  onChange={(e) => setWhatsappForm({ ...whatsappForm, phoneNumber: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="+56912345678"
                />
              </div>

              {/* Proveedor */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Proveedor
                </label>
                <select
                  value={whatsappForm.provider}
                  onChange={(e) => setWhatsappForm({ ...whatsappForm, provider: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Selecciona un proveedor</option>
                  <option value="baileys">Baileys (WhatsApp Web) - Recomendado</option>
                  <option value="twilio">Twilio</option>
                  <option value="messagebird">MessageBird</option>
                  <option value="meta">Meta (WhatsApp Business API)</option>
                  <option value="360dialog">360dialog</option>
                  <option value="whatsapp_web">WhatsApp Web (Otro)</option>
                </select>
              </div>

              {/* Campos según el proveedor */}
              {whatsappForm.provider === "twilio" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Account SID
                    </label>
                    <input
                      type="text"
                      value={whatsappForm.accountSid}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, accountSid: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxx"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Auth Token (API Key)
                    </label>
                    <input
                      type="password"
                      value={whatsappForm.apiKey}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, apiKey: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      placeholder="Tu Auth Token"
                    />
                  </div>
                </>
              )}

              {whatsappForm.provider === "meta" && (
                <>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Business ID
                    </label>
                    <input
                      type="text"
                      value={whatsappForm.businessId}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, businessId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Phone Number ID
                    </label>
                    <input
                      type="text"
                      value={whatsappForm.phoneNumberId}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, phoneNumberId: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Access Token
                    </label>
                    <input
                      type="password"
                      value={whatsappForm.accessToken}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, accessToken: e.target.value })}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </>
              )}

              {(whatsappForm.provider === "messagebird" || whatsappForm.provider === "360dialog" || whatsappForm.provider === "whatsapp_web") && (
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    API Key
                  </label>
                  <input
                    type="password"
                    value={whatsappForm.apiKey}
                    onChange={(e) => setWhatsappForm({ ...whatsappForm, apiKey: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    placeholder="Tu API Key"
                  />
                </div>
              )}

              {/* Webhook URL */}
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Webhook URL (opcional)
                </label>
                <input
                  type="url"
                  value={whatsappForm.webhookUrl}
                  onChange={(e) => setWhatsappForm({ ...whatsappForm, webhookUrl: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  placeholder="https://tu-dominio.com/api/whatsapp/webhook"
                />
                <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
                  URL donde recibirás los mensajes entrantes
                </p>
              </div>

              {/* Mensajes personalizados */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Mensajes Personalizados
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Mensaje de Bienvenida
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setWhatsappForm({
                            ...whatsappForm,
                            welcomeMessage: `¡Hola! 👋 Bienvenido a [Nombre de tu Negocio]

Estoy aquí para ayudarte a agendar tu cita.

📋 Servicios disponibles:
1. Corte de pelo - 30 min - $15.000
2. Corte + Barba - 45 min - $20.000
3. Corte + Barba + Peinado - 60 min - $25.000
4. Barba completa - 30 min - $12.000
5. Corte infantil - 30 min - $10.000

Responde con el número del servicio que deseas agendar.`
                          });
                        }}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                      >
                        📋 Usar ejemplo de barbería
                      </button>
                    </div>
                    <textarea
                      value={whatsappForm.welcomeMessage}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, welcomeMessage: e.target.value })}
                      rows={6}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                      placeholder="¡Hola! Bienvenido a nuestro servicio de agendamiento..."
                    />
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Este mensaje se enviará cuando alguien escriba por primera vez. Los servicios se agregarán automáticamente.
                    </p>
                  </div>

                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                        Mensaje de Confirmación
                      </label>
                      <button
                        type="button"
                        onClick={() => {
                          setWhatsappForm({
                            ...whatsappForm,
                            confirmationMessage: `✅ ¡Cita confirmada!

📅 Fecha: [FECHA]
🕐 Hora: [HORA]
💇 Servicio: [SERVICIO]
💰 Precio: $[PRECIO]

📍 Dirección: [Tu dirección]

⏰ Por favor, llega 5 minutos antes de tu cita.

Si necesitas cancelar o reagendar, responde "cancelar" o "reagendar".

¡Te esperamos! 👋`
                          });
                        }}
                        className="text-xs text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300"
                      >
                        📋 Usar ejemplo de barbería
                      </button>
                    </div>
                    <textarea
                      value={whatsappForm.confirmationMessage}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, confirmationMessage: e.target.value })}
                      rows={8}
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white font-mono text-sm"
                      placeholder="✅ Tu cita ha sido confirmada para el..."
                    />
                    <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                      Variables disponibles: [FECHA], [HORA], [SERVICIO], [PRECIO], [NOMBRE]. Se reemplazarán automáticamente.
                    </p>
                  </div>
                </div>
              </div>

              {/* Opciones */}
              <div className="border-t border-gray-200 dark:border-gray-700 pt-6">
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                  Opciones
                </h3>
                
                <div className="space-y-4">
                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={whatsappForm.autoReply}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, autoReply: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Respuesta automática activada
                    </span>
                  </label>

                  <label className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={whatsappForm.reminderEnabled}
                      onChange={(e) => setWhatsappForm({ ...whatsappForm, reminderEnabled: e.target.checked })}
                      className="rounded"
                    />
                    <span className="text-sm text-gray-700 dark:text-gray-300">
                      Enviar recordatorios de citas
                    </span>
                  </label>
                </div>
              </div>

              {/* Estado actual */}
              {whatsappConfig && (
                <div className={`p-4 rounded-lg border ${whatsappConfig.isActive ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800' : 'bg-gray-50 dark:bg-gray-700 border-gray-200 dark:border-gray-600'}`}>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className={`font-semibold ${whatsappConfig.isActive ? 'text-green-800 dark:text-green-400' : 'text-gray-700 dark:text-gray-300'}`}>
                        {whatsappConfig.isActive ? '✅ WhatsApp Activo' : '⚠️ WhatsApp Inactivo'}
                      </p>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                        Número: {whatsappConfig.phoneNumber} | Tipo: {whatsappConfig.type} | Proveedor: {whatsappConfig.provider || 'No configurado'}
                      </p>
                      {whatsappConfig.provider === 'baileys' && (
                        <p className="text-xs text-blue-600 dark:text-blue-400 mt-2">
                          💡 Con Baileys, escanea el QR code para conectar tu WhatsApp.
                        </p>
                      )}
                      {qrCode && (
                        <div className="mt-4 p-4 bg-white dark:bg-gray-800 rounded-lg border border-gray-300 dark:border-gray-700">
                          <p className="text-sm font-semibold mb-2 text-gray-700 dark:text-gray-300">
                            📱 Escanea este QR code con WhatsApp:
                          </p>
                          <div className="flex justify-center">
                            <div className="bg-white p-4 rounded-lg">
                              <QRCodeImage qrString={qrCode} />
                            </div>
                          </div>
                          <p className="text-xs text-gray-500 dark:text-gray-400 mt-2 text-center">
                            Abre WhatsApp → Configuración → Dispositivos vinculados → Vincular un dispositivo
                          </p>
                        </div>
                      )}
                      {checkingQR && !qrCode && (
                        <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                          <p className="text-sm text-blue-700 dark:text-blue-300">
                            ⏳ Generando QR code... Por favor espera.
                          </p>
                        </div>
                      )}
                    </div>
                    <div className="flex gap-2">
                      {whatsappConfig.provider === 'baileys' && !whatsappConfig.isActive && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!user) return;
                            
                            // Confirmar antes de limpiar sesión
                            const confirmar = confirm(
                              "Esto limpiará cualquier sesión anterior y generará un nuevo QR code.\n\n" +
                              "¿Deseas continuar?"
                            );
                            if (!confirmar) return;
                            
                            setLoading(true);
                            setQrCode(null);
                            setCheckingQR(true);
                            
                            try {
                              console.log('🔄 Iniciando conexión WhatsApp...');
                              const response = await fetch(`/api/whatsapp/connect?userId=${user.id}`, {
                                method: "POST",
                              });
                              const data = await response.json();
                              
                              if (response.ok) {
                                // Verificar inmediatamente si hay QR
                                if (data.state?.qrCode) {
                                  setQrCode(data.state.qrCode);
                                  setCheckingQR(false);
                                }
                                
                                // Iniciar polling para obtener el QR code si no está disponible aún
                                let checkCount = 0;
                                const maxChecks = 20; // Máximo 20 intentos (30 segundos)
                                let qrInterval: NodeJS.Timeout | null = null;
                                
                                qrInterval = setInterval(async () => {
                                  try {
                                    checkCount++;
                                    
                                    // Limitar intentos para evitar loop infinito
                                    if (checkCount > maxChecks) {
                                      console.log(`[QR Poll] Límite alcanzado (${maxChecks} intentos). Deteniendo polling.`);
                                      if (qrInterval) clearInterval(qrInterval);
                                      setCheckingQR(false);
                                      alert("No se pudo generar el QR code. Por favor, verifica la terminal del servidor o intenta nuevamente.");
                                      return;
                                    }
                                    
                                    const qrResponse = await fetch(`/api/whatsapp/connect?userId=${user.id}`);
                                    const qrData = await qrResponse.json();
                                    
                                    if (qrData.state?.qrCode) {
                                      console.log(`[QR Poll ${checkCount}] ✅ QR Code encontrado!`);
                                      setQrCode(qrData.state.qrCode);
                                      setCheckingQR(false);
                                      if (qrInterval) clearInterval(qrInterval);
                                      return;
                                    }
                                    
                                    if (qrData.state?.isConnected) {
                                      console.log(`[QR Poll ${checkCount}] ✅ WhatsApp conectado!`);
                                      if (qrInterval) clearInterval(qrInterval);
                                      setCheckingQR(false);
                                      setQrCode(null);
                                      alert("✅ WhatsApp conectado exitosamente!");
                                      await loadData(user.id);
                                      return;
                                    }
                                    
                                    // Si está conectando (QR escaneado pero aún no conectado)
                                    if (qrData.state?.isConnecting && !qrData.state?.qrCode) {
                                      if (checkCount % 3 === 0) {
                                        console.log(`[QR Poll ${checkCount}] 🔄 Conectando... (QR escaneado, esperando autenticación)`);
                                      }
                                      // Continuar verificando hasta que se conecte - aumentar límite
                                      if (checkCount > maxChecks) {
                                        // Extender el límite si está conectando
                                        console.log(`[QR Poll ${checkCount}] Aún conectando, continuando...`);
                                      }
                                    }
                                    
                                    // Solo log cada 5 intentos para no saturar la consola (solo si no está conectando)
                                    if (checkCount % 5 === 0 && !qrData.state?.isConnecting) {
                                      console.log(`[QR Poll ${checkCount}] Esperando QR... (${checkCount}/${maxChecks})`);
                                    }
                                  } catch (error) {
                                    console.error(`[QR Poll ${checkCount}] Error:`, error);
                                    if (checkCount >= maxChecks) {
                                      if (qrInterval) clearInterval(qrInterval);
                                      setCheckingQR(false);
                                    }
                                  }
                                }, 1500); // Verificar cada 1.5 segundos
                              } else {
                                setCheckingQR(false);
                                alert(data.error || "Error al conectar WhatsApp");
                              }
                            } catch (error) {
                              setCheckingQR(false);
                              console.error("Error:", error);
                              alert("Error al conectar WhatsApp");
                            } finally {
                              setLoading(false);
                            }
                          }}
                          disabled={loading}
                          className="px-4 py-2 bg-green-600 text-white rounded-lg text-sm font-semibold hover:bg-green-700 disabled:opacity-50"
                        >
                          {loading ? "Conectando..." : "Conectar"}
                        </button>
                      )}
                      {whatsappConfig.isActive && (
                        <button
                          type="button"
                          onClick={async () => {
                            if (!user) return;
                            const confirmDisconnect = confirm("¿Desconectar WhatsApp?");
                            if (!confirmDisconnect) return;
                            
                            setLoading(true);
                            try {
                              if (whatsappConfig.provider === 'baileys') {
                                const response = await fetch(`/api/whatsapp/disconnect?userId=${user.id}`, {
                                  method: "POST",
                                });
                                if (response.ok) {
                                  await loadData(user.id);
                                  alert("✅ WhatsApp desconectado");
                                }
                              } else {
                                const response = await fetch(`/api/whatsapp-config?userId=${user.id}`, {
                                  method: "DELETE",
                                });
                                if (response.ok) {
                                  await loadData(user.id);
                                  alert("✅ WhatsApp desactivado");
                                }
                              }
                            } catch {
                              alert("Error al desconectar WhatsApp");
                            } finally {
                              setLoading(false);
                            }
                          }}
                          disabled={loading}
                          className="px-4 py-2 bg-red-600 text-white rounded-lg text-sm font-semibold hover:bg-red-700 disabled:opacity-50"
                        >
                          {loading ? "Desconectando..." : "Desconectar"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* Botones */}
              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
                >
                  {loading ? "Guardando..." : "Guardar Configuración"}
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    if (!user) return;
                    setLoading(true);
                    try {
                      const response = await fetch("/api/whatsapp-config", {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                          userId: user.id,
                          isActive: true,
                        }),
                      });
                      if (response.ok) {
                        await loadData(user.id);
                        alert("✅ WhatsApp activado");
                      }
                    } catch {
                      alert("Error al activar WhatsApp");
                    } finally {
                      setLoading(false);
                    }
                  }}
                  disabled={loading || !whatsappConfig}
                  className="px-6 py-2 bg-green-600 text-white rounded-lg font-semibold hover:bg-green-700 transition-all disabled:opacity-50"
                >
                  Activar WhatsApp
                </button>
              </div>
            </form>

            <div className="mt-6 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
              <p className="text-sm text-blue-800 dark:text-blue-300">
                💡 <strong>Tip:</strong> Consulta la documentación en <code className="bg-blue-100 dark:bg-blue-900 px-2 py-1 rounded">CONFIGURAR_WHATSAPP.md</code> para instrucciones detalladas de cada proveedor.
              </p>
            </div>
          </div>
        )}

        {/* Notifications Tab */}
        {activeTab === "notifications" && (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg p-6 border border-gray-100 dark:border-gray-700">
            <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
              🔔 Configuración de Notificaciones
            </h2>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Configura cómo y cuándo recibir notificaciones sobre tus citas.
            </p>

            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!user) return;
                setLoading(true);
                try {
                  const response = await fetch("/api/notification-settings", {
                    method: "PATCH",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({
                      userId: user.id,
                      ...notificationSettings,
                    }),
                  });

                  if (response.ok) {
                    alert("✅ Configuración de notificaciones guardada");
                    await loadData(user.id);
                  } else {
                    const errorData = await response.json();
                    alert(errorData.error || "Error al guardar configuración");
                  }
                } catch (error) {
                  console.error("Error saving notification settings:", error);
                  alert("Error al guardar configuración");
                } finally {
                  setLoading(false);
                }
              }}
              className="space-y-6"
            >
              {/* Email Notifications */}
              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                      📧 Notificaciones por Email
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Activar/desactivar todas las notificaciones por email
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.emailNotifications}
                      onChange={(e) =>
                        setNotificationSettings({
                          ...notificationSettings,
                          emailNotifications: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>

              {/* Owner Notifications */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Notificaciones para el Dueño
                </h3>

                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Nueva cita agendada
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Recibir email cuando se crea una nueva cita
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.ownerNewAppointment}
                      onChange={(e) =>
                        setNotificationSettings({
                          ...notificationSettings,
                          ownerNewAppointment: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Cita cancelada
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Recibir email cuando se cancela una cita
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.ownerCancellation}
                      onChange={(e) =>
                        setNotificationSettings({
                          ...notificationSettings,
                          ownerCancellation: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>
              </div>

              {/* Client Reminders */}
              <div className="space-y-4">
                <h3 className="font-semibold text-gray-900 dark:text-white">
                  Recordatorios para Clientes
                </h3>

                <div className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div>
                    <p className="font-medium text-gray-900 dark:text-white">
                      Enviar recordatorios
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Enviar recordatorios automáticos a los clientes
                    </p>
                  </div>
                  <label className="relative inline-flex items-center cursor-pointer">
                    <input
                      type="checkbox"
                      checked={notificationSettings.clientReminder}
                      onChange={(e) =>
                        setNotificationSettings({
                          ...notificationSettings,
                          clientReminder: e.target.checked,
                        })
                      }
                      className="sr-only peer"
                    />
                    <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-indigo-300 dark:peer-focus:ring-indigo-800 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-indigo-600"></div>
                  </label>
                </div>

                {notificationSettings.clientReminder && (
                  <div className="grid grid-cols-2 gap-4 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Días antes de la cita
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="7"
                        value={notificationSettings.reminderDaysBefore}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            reminderDaysBefore: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Horas antes de la cita
                      </label>
                      <input
                        type="number"
                        min="0"
                        max="24"
                        value={notificationSettings.reminderHoursBefore}
                        onChange={(e) =>
                          setNotificationSettings({
                            ...notificationSettings,
                            reminderHoursBefore: parseInt(e.target.value) || 0,
                          })
                        }
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Email Configuration Info */}
              <div className="p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                <p className="text-sm text-yellow-800 dark:text-yellow-300">
                  ⚠️ <strong>Configuración de Email requerida:</strong> Para enviar notificaciones por email, configura las variables de entorno:
                  <code className="block mt-2 bg-yellow-100 dark:bg-yellow-900 px-2 py-1 rounded text-xs">
                    SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS
                  </code>
                </p>
              </div>

              <div className="flex gap-4">
                <button
                  type="submit"
                  disabled={loading}
                  className="px-6 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all disabled:opacity-50"
                >
                  {loading ? "Guardando..." : "Guardar Configuración"}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

