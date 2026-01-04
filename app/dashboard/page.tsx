"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Suspense } from "react";
import { PopularServicesChart, StatusChart, WeeklyChart, RevenueChart } from "@/components/Charts";
import { ChartSkeleton, StatsCardSkeleton } from "@/components/ChartSkeleton";
import { AppointmentCard } from "@/components/AppointmentCard";
import { Card } from "@/components/ui/Card";
import { GradientText } from "@/components/GradientText";
import { Calendar, TrendingUp, Users, BarChart3, Settings, FileText, RefreshCw, Plus, MessageSquare, Globe } from "lucide-react";
import { Button } from "@/components/ui/Button";
import toast from "react-hot-toast";

interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  date: string;
  time: string;
  duration: number;
  status: "pending" | "confirmed" | "completed" | "cancelled";
  service?: {
    id: string;
    name: string;
    duration: number;
  } | null;
}

interface User {
  id: string;
  email: string;
  name: string;
  plan: string;
}

interface Service {
  id: string;
  name: string;
  duration: number;
  isActive: boolean;
}

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split("T")[0]);
  const [showNewAppointment, setShowNewAppointment] = useState(false);
  const [services, setServices] = useState<Service[]>([]);
  const [syncing, setSyncing] = useState(false);
  interface Stats {
    total: number;
    confirmed: number;
    pending: number;
    cancelled: number;
    completed: number;
    today: number;
    week: number;
    month: number;
    estimatedRevenue: number;
    popularServices: Array<{ name: string; count: number; revenue: number }>;
    appointmentsByDay: {
      domingo: number;
      lunes: number;
      martes: number;
      miércoles: number;
      jueves: number;
      viernes: number;
      sábado: number;
    };
    occupancyRate: number;
    totalHoursBooked: number;
    revenueByWeek?: Array<{ date: string; revenue: number }>;
  }
  const [stats, setStats] = useState<Stats | null>(null);
  const [newAppointment, setNewAppointment] = useState({
    clientName: "",
    clientPhone: "",
    date: "",
    time: "",
    serviceId: "",
  });

  const loadData = useCallback(async (userId: string) => {
    // Cargar citas desde la API
    try {
      const response = await fetch(
        `/api/appointments?userId=${userId}`
      );
      if (response.ok) {
        const data = await response.json();
        if (data.appointments) {
          setAppointments(data.appointments);
        }
      }
    } catch (error) {
      console.error("Error loading appointments:", error);
    }

    // Cargar servicios
    try {
      const response = await fetch(`/api/services?userId=${userId}`);
      if (!response.ok) {
        console.error("Error loading services:", response.statusText);
        setServices([]);
        return;
      }
      const data = await response.json();
      if (data.services && Array.isArray(data.services)) {
        // Filtrar solo servicios activos
        const activeServices = data.services.filter((s: Service) => s.isActive !== false);
        setServices(activeServices);
        console.log("Servicios cargados:", activeServices.length);
      } else {
        console.log("No hay servicios o formato inválido");
        setServices([]);
      }
    } catch (error) {
      console.error("Error loading services:", error);
      setServices([]);
    }

    // Cargar estadísticas
    try {
      const statsResponse = await fetch(`/api/stats?userId=${userId}`);
      if (statsResponse.ok) {
        const statsData = await statsResponse.json();
        if (statsData.stats) {
          setStats(statsData.stats);
        }
      }
    } catch (error) {
      console.error("Error loading stats:", error);
    }
  }, []);

  useEffect(() => {
    // Verificar si el usuario está logueado
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/login");
      return;
    }
    
    const parsedUser = JSON.parse(userData) as User;
    setUser(parsedUser);
    loadData(parsedUser.id);

    // Escuchar eventos de actualización de servicios desde otras pestañas
    const handleStorageChange = (e: StorageEvent) => {
      if (e.key === 'services_updated' && parsedUser.id) {
        loadData(parsedUser.id);
      }
    };

    window.addEventListener('storage', handleStorageChange);
    
    // También escuchar eventos personalizados
    const handleServicesUpdate = () => {
      if (parsedUser.id) {
        loadData(parsedUser.id);
      }
    };

    window.addEventListener('servicesUpdated', handleServicesUpdate);

    // Polling para actualizar citas automáticamente (cada 10 segundos)
    const appointmentPolling = setInterval(() => {
      if (parsedUser.id) {
        loadData(parsedUser.id);
      }
    }, 10000); // Actualizar cada 10 segundos

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('servicesUpdated', handleServicesUpdate);
      clearInterval(appointmentPolling);
    };
  }, [router, loadData]);

  const handleLogout = async () => {
    if (!confirm("¿Estás seguro de que deseas cerrar sesión?")) {
      return;
    }
    
    try {
      const response = await fetch("/api/auth/logout", {
        method: "POST",
      });
      
      if (response.ok) {
        localStorage.removeItem("user");
        toast.success("Sesión cerrada exitosamente");
        router.push("/");
      } else {
        toast.error("Error al cerrar sesión");
      }
    } catch (error) {
      console.error("Error logging out:", error);
      localStorage.removeItem("user");
      toast.success("Sesión cerrada exitosamente");
      router.push("/");
    }
  };

  const handleSyncGoogleCalendar = async () => {
    if (!user) return;

    setSyncing(true);
    try {
      const response = await fetch(`/api/google-calendar/sync?userId=${user.id}`, {
        method: "POST",
      });

      const data = await response.json();

      if (!response.ok) {
        toast.error(data.error || "Error al sincronizar Google Calendar");
        setSyncing(false);
        return;
      }

      // Recargar datos para mostrar los eventos sincronizados
      await loadData(user.id);
      toast.success(`Sincronización exitosa! Se agregaron ${data.synced} eventos de Google Calendar.`);
    } catch (error) {
      console.error("Error syncing Google Calendar:", error);
      toast.error("Error al sincronizar Google Calendar. Por favor, intenta de nuevo.");
    } finally {
      setSyncing(false);
    }
  };

  const handleAddAppointment = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!user) return;

    try {
      const response = await fetch("/api/appointments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newAppointment,
          userId: user.id,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        if (data.conflict) {
          toast.error("Ya existe una cita en este horario. Por favor, selecciona otro.");
        } else {
          toast.error(data.error || "Error al crear la cita");
        }
        return;
      }

      // Recargar datos para asegurar sincronización
      await loadData(user.id);
      setNewAppointment({
        clientName: "",
        clientPhone: "",
        date: "",
        time: "",
        serviceId: "",
      });
      setShowNewAppointment(false);
    } catch {
      alert("Error al crear la cita. Por favor, intenta de nuevo.");
    }
  };

  const filteredAppointments = appointments.filter(
    (apt) => apt.date === selectedDate
  );

  // Estadísticas básicas (fallback si no hay stats cargadas)
  const basicStats = {
    total: appointments.length,
    today: appointments.filter(
      (apt) => apt.date === new Date().toISOString().split("T")[0]
    ).length,
    pending: appointments.filter((apt) => apt.status === "pending").length,
    confirmed: appointments.filter((apt) => apt.status === "confirmed").length,
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950 relative overflow-hidden">
      
      {/* Animated Background Elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            rotate: [0, 90, 0],
          }}
          transition={{
            duration: 20,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -top-40 -right-40 w-80 h-80 bg-indigo-300/20 dark:bg-indigo-500/10 rounded-full blur-3xl"
        />
        <motion.div
          animate={{
            scale: [1.2, 1, 1.2],
            rotate: [90, 0, 90],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "linear",
          }}
          className="absolute -bottom-40 -left-40 w-96 h-96 bg-purple-300/20 dark:bg-purple-500/10 rounded-full blur-3xl"
        />
      </div>

      {/* Navigation */}
      <motion.nav
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5 }}
        className="fixed top-0 w-full z-50 bg-white/80 dark:bg-gray-900/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-800/50 shadow-sm"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <Link href="/" className="text-2xl font-bold text-gray-900 dark:text-white">
              Agenda<GradientText>Aqui</GradientText>
            </Link>
            <div className="flex items-center gap-4">
              <Link
                href="/dashboard/settings"
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
              >
                Configuración
              </Link>
              <Link
                href="/dashboard/clients"
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
              >
                Clientes
              </Link>
              <div className="flex items-center gap-2 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 rounded-lg">
                <Users className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
                <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                  {user.name || user.email}
                </span>
              </div>
              <button
                onClick={handleLogout}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </motion.nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24 relative z-10">
        {/* Stats Cards - Compactas arriba */}
        {!stats ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            {[1, 2, 3, 4].map((i) => (
              <StatsCardSkeleton key={i} />
            ))}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6"
          >
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              className="relative bg-gradient-to-br from-gray-50 to-white dark:from-gray-800 dark:to-gray-900 rounded-xl p-6 shadow-lg border border-gray-100 dark:border-gray-700 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-100 dark:bg-indigo-900/30 rounded-full blur-2xl opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative">
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {stats?.total ?? basicStats.total}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                  Total Citas
                </div>
              </div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              className="relative bg-gradient-to-br from-indigo-50 to-indigo-100/50 dark:from-indigo-900/20 dark:to-indigo-800/10 rounded-xl p-6 shadow-lg border border-indigo-200 dark:border-indigo-800 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-200 dark:bg-indigo-800/50 rounded-full blur-2xl opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative">
                <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-1">
                  {stats?.today ?? basicStats.today}
                </div>
                <div className="text-sm text-indigo-700 dark:text-indigo-300 font-medium">
                  Hoy
                </div>
              </div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              className="relative bg-gradient-to-br from-yellow-50 to-yellow-100/50 dark:from-yellow-900/20 dark:to-yellow-800/10 rounded-xl p-6 shadow-lg border border-yellow-200 dark:border-yellow-800 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-yellow-200 dark:bg-yellow-800/50 rounded-full blur-2xl opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative">
                <div className="text-3xl font-bold text-yellow-600 dark:text-yellow-400 mb-1">
                  {stats?.pending ?? basicStats.pending}
                </div>
                <div className="text-sm text-yellow-700 dark:text-yellow-300 font-medium">
                  Pendientes
                </div>
              </div>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.05, y: -4 }}
              className="relative bg-gradient-to-br from-green-50 to-green-100/50 dark:from-green-900/20 dark:to-green-800/10 rounded-xl p-6 shadow-lg border border-green-200 dark:border-green-800 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-20 h-20 bg-green-200 dark:bg-green-800/50 rounded-full blur-2xl opacity-50 group-hover:opacity-75 transition-opacity" />
              <div className="relative">
                <div className="text-3xl font-bold text-green-600 dark:text-green-400 mb-1">
                  {stats?.confirmed ?? basicStats.confirmed}
                </div>
                <div className="text-sm text-green-700 dark:text-green-300 font-medium">
                  Confirmadas
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Main Content - Citas Primero */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Calendar & Appointments */}
          <div className="lg:col-span-2">
            <Card className="p-6">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white">
                  Mis Citas
                </h2>
                <div className="flex gap-3 flex-wrap">
                  <Button
                    onClick={async () => {
                      if (!user) return;
                      try {
                        const response = await fetch(
                          `/api/export/report?userId=${user.id}`
                        );
                        if (response.ok) {
                          const blob = await response.blob();
                          const url = window.URL.createObjectURL(blob);
                          const a = document.createElement("a");
                          a.href = url;
                          a.download = `reporte-citas-${Date.now()}.pdf`;
                          document.body.appendChild(a);
                          a.click();
                          window.URL.revokeObjectURL(url);
                          document.body.removeChild(a);
                          toast.success("Reporte descargado exitosamente");
                        } else {
                          toast.error("Error al generar el reporte");
                        }
                      } catch (error) {
                        console.error("Error exporting report:", error);
                        toast.error("Error al exportar el reporte");
                      }
                    }}
                    variant="outline"
                    size="md"
                    className="flex items-center gap-2"
                  >
                    <FileText className="w-4 h-4" />
                    Exportar PDF
                  </Button>
                  <Button
                    onClick={handleSyncGoogleCalendar}
                    disabled={syncing}
                    variant="outline"
                    size="md"
                    className="flex items-center gap-2"
                  >
                    {syncing ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="w-4 h-4 border-2 border-indigo-600 border-t-transparent rounded-full"
                        />
                        Sincronizando...
                      </>
                    ) : (
                      <>
                        <RefreshCw className="w-4 h-4" />
                        Sincronizar
                      </>
                    )}
                  </Button>
                  <Button
                    onClick={() => setShowNewAppointment(true)}
                    variant="primary"
                    size="md"
                    className="flex items-center gap-2"
                  >
                    <Plus className="w-4 h-4" />
                    Nueva Cita
                  </Button>
                </div>
              </div>

              {/* Date Selector */}
              <div className="mb-6">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Seleccionar Fecha
                </label>
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              {/* Appointments List */}
              <div className="space-y-3">
                {filteredAppointments.length === 0 ? (
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="text-center py-16 text-gray-500 dark:text-gray-400"
                  >
                    <Calendar className="w-16 h-16 mx-auto mb-4 text-gray-300 dark:text-gray-600" />
                    <p className="text-lg font-medium">No hay citas programadas para esta fecha</p>
                    <p className="text-sm mt-2">Selecciona otra fecha o crea una nueva cita</p>
                  </motion.div>
                ) : (
                  filteredAppointments.map((appointment, index) => (
                    <AppointmentCard key={appointment.id} appointment={appointment} index={index} />
                  ))
                )}
              </div>
            </Card>
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Clients Link */}
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
            >
              <Link href="/dashboard/clients">
                <Card hover className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                    <Users className="w-5 h-5 text-indigo-600" />
                    Clientes
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Ver historial de clientes y sus citas anteriores
                  </p>
                </Card>
              </Link>
            </motion.div>

            {/* Settings Link */}
            <motion.div
              whileHover={{ y: -4, scale: 1.02 }}
            >
              <Link href="/dashboard/settings">
                <Card hover className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
                    <Settings className="w-5 h-5 text-indigo-600" />
                    Configuración
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Configura servicios, horarios, colación y Google Calendar
                  </p>
                </Card>
              </Link>
            </motion.div>

            {/* WhatsApp Integration */}
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-green-600" />
                Integración WhatsApp
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Conecta tu WhatsApp para recibir y confirmar citas automáticamente
              </p>
              <Button
                href="/dashboard/settings?tab=whatsapp"
                variant="primary"
                size="md"
                className="w-full"
              >
                Configurar WhatsApp
              </Button>
            </Card>

            {/* Widget Code */}
            <Card className="p-6">
              <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <Globe className="w-5 h-5 text-indigo-600" />
                Widget para tu Web
              </h3>
              <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">
                Copia este código para integrar tu agenda en tu sitio web
              </p>
              <div className="bg-gray-100 dark:bg-gray-700 rounded-lg p-3 mb-4">
                <code className="text-xs text-gray-800 dark:text-gray-200 break-all">
                  {`<iframe src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/widget?userId=${user?.id}" width="100%" height="600" frameborder="0"></iframe>`}
                </code>
              </div>
              <Button
                onClick={() => {
                  const code = `<iframe src="${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}/widget?userId=${user?.id}" width="100%" height="600" frameborder="0"></iframe>`;
                  navigator.clipboard.writeText(code);
                  toast.success("Código copiado al portapapeles");
                }}
                variant="primary"
                size="md"
                className="w-full"
              >
                Copiar Código
              </Button>
            </Card>
          </div>
        </div>

        {/* Estadísticas Avanzadas - Debajo de las Citas */}
        {stats && (
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8"
          >
            {/* Ingresos Estimados */}
            <motion.div
              whileHover={{ scale: 1.03, y: -5 }}
              className="relative bg-gradient-to-br from-green-50 via-emerald-50 to-teal-50 dark:from-green-900/30 dark:via-emerald-900/20 dark:to-teal-900/20 rounded-xl p-6 shadow-xl border border-green-200 dark:border-green-800 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-green-300/30 dark:bg-green-700/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-bold text-green-700 dark:text-green-400 uppercase tracking-wide">
                    Ingresos Estimados
                  </div>
                  <TrendingUp className="w-6 h-6 text-green-600 dark:text-green-400" />
                </div>
                <div className="text-4xl font-bold text-green-700 dark:text-green-400 mb-2">
                  ${stats.estimatedRevenue?.toLocaleString('es-CL') || '0'}
                </div>
                <div className="text-xs text-green-600 dark:text-green-500 font-medium">
                  Citas confirmadas y completadas
                </div>
              </div>
            </motion.div>

            {/* Tasa de Ocupación */}
            <motion.div
              whileHover={{ scale: 1.03, y: -5 }}
              className="relative bg-gradient-to-br from-blue-50 via-indigo-50 to-cyan-50 dark:from-blue-900/30 dark:via-indigo-900/20 dark:to-cyan-900/20 rounded-xl p-6 shadow-xl border border-blue-200 dark:border-blue-800 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-blue-300/30 dark:bg-blue-700/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-bold text-blue-700 dark:text-blue-400 uppercase tracking-wide">
                    Tasa de Ocupación
                  </div>
                  <BarChart3 className="w-6 h-6 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="text-4xl font-bold text-blue-700 dark:text-blue-400 mb-2">
                  {stats.occupancyRate || 0}%
                </div>
                <div className="text-xs text-blue-600 dark:text-blue-500 font-medium">
                  Últimos 7 días • {stats.totalHoursBooked || 0}h reservadas
                </div>
              </div>
            </motion.div>

            {/* Esta Semana */}
            <motion.div
              whileHover={{ scale: 1.03, y: -5 }}
              className="relative bg-gradient-to-br from-purple-50 via-pink-50 to-rose-50 dark:from-purple-900/30 dark:via-pink-900/20 dark:to-rose-900/20 rounded-xl p-6 shadow-xl border border-purple-200 dark:border-purple-800 overflow-hidden group"
            >
              <div className="absolute top-0 right-0 w-32 h-32 bg-purple-300/30 dark:bg-purple-700/20 rounded-full blur-3xl group-hover:scale-150 transition-transform duration-500" />
              <div className="relative">
                <div className="flex items-center justify-between mb-3">
                  <div className="text-sm font-bold text-purple-700 dark:text-purple-400 uppercase tracking-wide">
                    Esta Semana
                  </div>
                  <Calendar className="w-6 h-6 text-purple-600 dark:text-purple-400" />
                </div>
                <div className="text-4xl font-bold text-purple-700 dark:text-purple-400 mb-2">
                  {stats.week || 0}
                </div>
                <div className="text-xs text-purple-600 dark:text-purple-500 font-medium">
                  {stats.month || 0} este mes
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}

        {/* Gráficos Visuales */}
        {!stats ? (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8">
            <Card>
              <ChartSkeleton />
            </Card>
            <Card>
              <ChartSkeleton />
            </Card>
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: 0.2 }}
            className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8"
          >
            {/* Gráfico de Servicios Populares */}
            {stats.popularServices && stats.popularServices.length > 0 && (
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ duration: 0.4 }}
                whileHover={{ y: -4 }}
              >
                <Card className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <BarChart3 className="w-5 h-5 text-indigo-600" />
                    Servicios Más Populares
                  </h3>
                  <Suspense fallback={<ChartSkeleton />}>
                    <PopularServicesChart data={stats.popularServices} />
                  </Suspense>
                </Card>
              </motion.div>
            )}

            {/* Gráfico de Estado de Citas */}
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.4 }}
              whileHover={{ y: -4 }}
            >
              <Card className="p-6">
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-indigo-600" />
                  Estado de Citas
                </h3>
                <Suspense fallback={<ChartSkeleton />}>
                  <StatusChart
                    data={[
                      { name: 'Confirmadas', value: stats.confirmed || 0, color: '#10b981' },
                      { name: 'Pendientes', value: stats.pending || 0, color: '#f59e0b' },
                      { name: 'Completadas', value: stats.completed || 0, color: '#3b82f6' },
                      { name: 'Canceladas', value: stats.cancelled || 0, color: '#ef4444' },
                    ]}
                  />
                </Suspense>
              </Card>
            </motion.div>

            {/* Gráfico de Citas por Día de la Semana */}
            {stats.appointmentsByDay && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.1 }}
                whileHover={{ y: -4 }}
                className="lg:col-span-2"
              >
                <Card className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Calendar className="w-5 h-5 text-indigo-600" />
                    Citas por Día de la Semana (Últimos 30 días)
                  </h3>
                  <Suspense fallback={<ChartSkeleton />}>
                    <WeeklyChart
                      data={[
                        { name: 'Dom', value: stats.appointmentsByDay.domingo || 0 },
                        { name: 'Lun', value: stats.appointmentsByDay.lunes || 0 },
                        { name: 'Mar', value: stats.appointmentsByDay.martes || 0 },
                        { name: 'Mié', value: stats.appointmentsByDay.miércoles || 0 },
                        { name: 'Jue', value: stats.appointmentsByDay.jueves || 0 },
                        { name: 'Vie', value: stats.appointmentsByDay.viernes || 0 },
                        { name: 'Sáb', value: stats.appointmentsByDay.sábado || 0 },
                      ]}
                    />
                  </Suspense>
                </Card>
              </motion.div>
            )}

            {/* Gráfico de Ingresos (si hay datos) */}
            {stats && stats.revenueByWeek && stats.revenueByWeek.some(w => w.revenue > 0) && (
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4, delay: 0.15 }}
                whileHover={{ y: -4 }}
                className="lg:col-span-2"
              >
                <Card className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-green-600" />
                    Ingresos Estimados (Últimos 30 días)
                  </h3>
                  <Suspense fallback={<ChartSkeleton />}>
                    <RevenueChart
                      data={stats.revenueByWeek}
                    />
                  </Suspense>
                </Card>
              </motion.div>
            )}
          </motion.div>
        )}

        {/* Servicios Más Populares (Lista) */}
        {stats && stats.popularServices && stats.popularServices.length > 0 && (
          <Card className="p-6 mb-8">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <BarChart3 className="w-5 h-5 text-indigo-600" />
              Top Servicios
            </h3>
            <div className="space-y-3">
              {stats.popularServices.map((service: { name: string; count: number; revenue: number }, index: number) => (
                <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-indigo-100 dark:bg-indigo-900/50 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-semibold text-gray-900 dark:text-white">
                        {service.name}
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {service.count} {service.count === 1 ? 'cita' : 'citas'}
                      </div>
                    </div>
                  </div>
                  {service.revenue > 0 && (
                    <div className="text-right">
                      <div className="font-bold text-green-600 dark:text-green-400">
                        ${service.revenue.toLocaleString('es-CL')}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </Card>
        )}
      </div>

      {/* New Appointment Modal */}
      {showNewAppointment && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-8 max-w-md w-full">
            <h3 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-6">
              Nueva Cita
            </h3>
            <form onSubmit={handleAddAppointment} className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Nombre del Cliente
                </label>
                <input
                  type="text"
                  required
                  value={newAppointment.clientName}
                  onChange={(e) =>
                    setNewAppointment({ ...newAppointment, clientName: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Teléfono
                </label>
                <input
                  type="tel"
                  required
                  value={newAppointment.clientPhone}
                  onChange={(e) =>
                    setNewAppointment({ ...newAppointment, clientPhone: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Fecha
                  </label>
                  <input
                    type="date"
                    required
                    value={newAppointment.date}
                    onChange={(e) =>
                      setNewAppointment({ ...newAppointment, date: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Hora
                  </label>
                  <input
                    type="time"
                    required
                    value={newAppointment.time}
                    onChange={(e) =>
                      setNewAppointment({ ...newAppointment, time: e.target.value })
                    }
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Servicio
                </label>
                <select
                  required
                  value={newAppointment.serviceId}
                  onChange={(e) =>
                    setNewAppointment({ ...newAppointment, serviceId: e.target.value })
                  }
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                >
                  <option value="">Selecciona un servicio</option>
                  {services.length === 0 ? (
                    <option value="" disabled>
                      No hay servicios disponibles. Crea uno en Configuración.
                    </option>
                  ) : (
                    services.map((service) => (
                      <option key={service.id} value={service.id}>
                        {service.name} ({service.duration} min)
                      </option>
                    ))
                  )}
                </select>
              </div>
              <div className="flex gap-4 pt-4">
                <button
                  type="button"
                  onClick={() => setShowNewAppointment(false)}
                  className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-lg font-semibold hover:bg-gray-50 dark:hover:bg-gray-700 transition-all"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg font-semibold hover:from-indigo-700 hover:to-purple-700 transition-all"
                >
                  Crear Cita
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

