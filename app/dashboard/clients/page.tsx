"use client";

import { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Client {
  name: string;
  phone: string;
  email: string | null;
  totalAppointments: number;
  totalSpent: number;
  lastAppointment: string | null;
  appointments: Appointment[];
}

interface Appointment {
  id: string;
  clientName: string;
  clientPhone: string;
  clientEmail: string | null;
  date: string;
  time: string;
  duration: number;
  status: string;
  service: {
    id: string;
    name: string;
    duration: number;
    price: number | null;
  } | null;
}

interface User {
  id: string;
  email: string;
  name: string;
}

export default function ClientsPage() {
  const router = useRouter();
  const [user, setUser] = useState<User | null>(null);
  const [clients, setClients] = useState<Client[]>([]);
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [clientNotes, setClientNotes] = useState<Array<{ id: string; note: string; createdAt: string }>>([]);
  const [newNote, setNewNote] = useState("");
  const [showNotes, setShowNotes] = useState(false);

  const loadClients = useCallback(async (userId: string) => {
    setLoading(true);
    try {
      const response = await fetch(`/api/clients?userId=${userId}`);
      if (response.ok) {
        const data = await response.json();
        if (data.clients) {
          setClients(data.clients);
        }
      }
    } catch (error) {
      console.error("Error loading clients:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  const loadClientDetails = useCallback(async (userId: string, phone: string) => {
    try {
      const response = await fetch(`/api/clients?userId=${userId}&clientId=${phone}`);
      if (response.ok) {
        const data = await response.json();
        if (data.client) {
          setSelectedClient(data.client);
        }
      }
      
      // Cargar notas del cliente
      const notesResponse = await fetch(`/api/client-notes?userId=${userId}&clientPhone=${phone}`);
      if (notesResponse.ok) {
        const notesData = await notesResponse.json();
        if (notesData.notes) {
          setClientNotes(notesData.notes);
        }
      }
    } catch (error) {
      console.error("Error loading client details:", error);
    }
  }, []);

  const handleAddNote = async () => {
    if (!user || !selectedClient || !newNote.trim()) return;

    try {
      const response = await fetch("/api/client-notes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          clientPhone: selectedClient.phone,
          note: newNote,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.note) {
          setClientNotes([data.note, ...clientNotes]);
          setNewNote("");
        }
      }
    } catch (error) {
      console.error("Error adding note:", error);
      alert("Error al agregar nota");
    }
  };

  const handleDeleteNote = async (noteId: string) => {
    if (!user || !confirm("¿Eliminar esta nota?")) return;

    try {
      const response = await fetch(`/api/client-notes?id=${noteId}&userId=${user.id}`, {
        method: "DELETE",
      });

      if (response.ok) {
        setClientNotes(clientNotes.filter(n => n.id !== noteId));
      }
    } catch (error) {
      console.error("Error deleting note:", error);
      alert("Error al eliminar nota");
    }
  };

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (!userData) {
      router.push("/login");
      return;
    }

    const parsedUser = JSON.parse(userData) as User;
    setUser(parsedUser);
    loadClients(parsedUser.id);
  }, [router, loadClients]);

  const filteredClients = clients.filter((client) =>
    client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    client.phone.includes(searchTerm)
  );

  if (!user) return null;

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
                Dashboard
              </Link>
              <span className="text-gray-700 dark:text-gray-300">
                {user.name || user.email}
              </span>
              <button
                onClick={() => {
                  localStorage.removeItem("user");
                  router.push("/");
                }}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
              >
                Cerrar Sesión
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-6">
          <h1 className="text-3xl font-display font-bold text-gray-900 dark:text-white mb-2">
            👥 Clientes
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Gestiona tus clientes y revisa su historial de citas
          </p>
        </div>

        {/* Search */}
        <div className="mb-6">
          <input
            type="text"
            placeholder="Buscar por nombre o teléfono..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full max-w-md px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
          />
        </div>

        {loading ? (
          <div className="text-center py-12 text-gray-500 dark:text-gray-400">
            Cargando clientes...
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Clients List */}
            <div className="lg:col-span-1">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
                <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                  <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                    Lista de Clientes ({filteredClients.length})
                  </h2>
                </div>
                <div className="max-h-[600px] overflow-y-auto">
                  {filteredClients.length === 0 ? (
                    <div className="p-4 text-center text-gray-500 dark:text-gray-400">
                      No hay clientes
                    </div>
                  ) : (
                    filteredClients.map((client) => (
                      <button
                        key={client.phone}
                        onClick={() => {
                          setSelectedClient(client);
                          loadClientDetails(user.id, client.phone);
                        }}
                        className={`w-full p-4 text-left border-b border-gray-100 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors ${
                          selectedClient?.phone === client.phone
                            ? "bg-indigo-50 dark:bg-indigo-900/20 border-indigo-200 dark:border-indigo-800"
                            : ""
                        }`}
                      >
                        <div className="font-semibold text-gray-900 dark:text-white mb-1">
                          {client.name}
                        </div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">
                          📞 {client.phone}
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-500 dark:text-gray-500">
                          <span>{client.totalAppointments} {client.totalAppointments === 1 ? 'cita' : 'citas'}</span>
                          {client.totalSpent > 0 && (
                            <span className="text-green-600 dark:text-green-400">
                              ${client.totalSpent.toLocaleString('es-CL')}
                            </span>
                          )}
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </div>

            {/* Client Details */}
            <div className="lg:col-span-2">
              {selectedClient ? (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-6">
                  <div className="mb-6">
                    <h2 className="text-2xl font-display font-bold text-gray-900 dark:text-white mb-2">
                      {selectedClient.name}
                    </h2>
                    <div className="space-y-1 text-gray-600 dark:text-gray-400">
                      <p>📞 {selectedClient.phone}</p>
                      {selectedClient.email && <p>📧 {selectedClient.email}</p>}
                      <div className="flex gap-4 mt-3">
                        <div className="bg-indigo-50 dark:bg-indigo-900/20 px-4 py-2 rounded-lg">
                          <div className="text-sm text-indigo-600 dark:text-indigo-400">Total Citas</div>
                          <div className="text-xl font-bold text-indigo-700 dark:text-indigo-300">
                            {selectedClient.totalAppointments}
                          </div>
                        </div>
                        {selectedClient.totalSpent > 0 && (
                          <div className="bg-green-50 dark:bg-green-900/20 px-4 py-2 rounded-lg">
                            <div className="text-sm text-green-600 dark:text-green-400">Total Gastado</div>
                            <div className="text-xl font-bold text-green-700 dark:text-green-300">
                              ${selectedClient.totalSpent.toLocaleString('es-CL')}
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Notas Privadas */}
                  <div className="mb-6">
                    <div className="flex items-center justify-between mb-4">
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        📝 Notas Privadas
                      </h3>
                      <button
                        onClick={() => setShowNotes(!showNotes)}
                        className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                      >
                        {showNotes ? "Ocultar" : "Ver notas"}
                      </button>
                    </div>
                    {showNotes && (
                      <div className="space-y-3">
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={newNote}
                            onChange={(e) => setNewNote(e.target.value)}
                            onKeyPress={(e) => e.key === 'Enter' && handleAddNote()}
                            placeholder="Agregar nota privada..."
                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                          />
                          <button
                            onClick={handleAddNote}
                            className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                          >
                            Agregar
                          </button>
                        </div>
                        <div className="space-y-2 max-h-48 overflow-y-auto">
                          {clientNotes.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                              No hay notas
                            </p>
                          ) : (
                            clientNotes.map((note) => (
                              <div
                                key={note.id}
                                className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-3 flex justify-between items-start"
                              >
                                <div className="flex-1">
                                  <p className="text-sm text-gray-900 dark:text-white">{note.note}</p>
                                  <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                    {new Date(note.createdAt).toLocaleDateString('es-ES')}
                                  </p>
                                </div>
                                <button
                                  onClick={() => handleDeleteNote(note.id)}
                                  className="text-red-500 hover:text-red-700 text-sm ml-2"
                                >
                                  ✕
                                </button>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    )}
                  </div>

                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
                      Historial de Citas
                    </h3>
                    <div className="space-y-3">
                      {selectedClient.appointments.length === 0 ? (
                        <div className="text-center py-8 text-gray-500 dark:text-gray-400">
                          No hay citas registradas
                        </div>
                      ) : (
                        selectedClient.appointments.map((appointment) => (
                          <div
                            key={appointment.id}
                            className="border border-gray-200 dark:border-gray-700 rounded-lg p-4 hover:shadow-md transition-all"
                          >
                            <div className="flex justify-between items-start">
                              <div>
                                <div className="font-semibold text-gray-900 dark:text-white mb-1">
                                  {appointment.service?.name || "Sin servicio"}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  📅 {new Date(appointment.date).toLocaleDateString('es-ES', {
                                    weekday: 'long',
                                    year: 'numeric',
                                    month: 'long',
                                    day: 'numeric'
                                  })}
                                </div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                  🕐 {appointment.time} • {appointment.duration} min
                                </div>
                                {appointment.service?.price && (
                                  <div className="text-sm text-green-600 dark:text-green-400 mt-1">
                                    💰 ${appointment.service.price.toLocaleString('es-CL')}
                                  </div>
                                )}
                              </div>
                              <span
                                className={`inline-block px-3 py-1 rounded text-xs font-medium ${
                                  appointment.status === "confirmed"
                                    ? "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400"
                                    : appointment.status === "pending"
                                    ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400"
                                    : appointment.status === "completed"
                                    ? "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400"
                                    : "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300"
                                }`}
                              >
                                {appointment.status === "confirmed"
                                  ? "Confirmada"
                                  : appointment.status === "pending"
                                  ? "Pendiente"
                                  : appointment.status === "completed"
                                  ? "Completada"
                                  : "Cancelada"}
                              </span>
                            </div>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 p-12 text-center">
                  <div className="text-6xl mb-4">👥</div>
                  <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
                    Selecciona un cliente
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400">
                    Haz clic en un cliente de la lista para ver su historial completo
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

