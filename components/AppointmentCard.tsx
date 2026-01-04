"use client";

import { motion } from "framer-motion";
import { Phone, Clock, Calendar as CalendarIcon } from "lucide-react";

interface AppointmentCardProps {
  appointment: {
    id: string;
    clientName: string;
    clientPhone: string;
    date: string;
    time: string;
    duration?: number;
    service?: { name: string } | null;
    status: string;
  };
  index: number;
}

export function AppointmentCard({ appointment, index }: AppointmentCardProps) {
  const statusColors = {
    confirmed: "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400 border-green-200 dark:border-green-800",
    pending: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400 border-yellow-200 dark:border-yellow-800",
    completed: "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800",
    cancelled: "bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600",
  };

  const statusLabels = {
    confirmed: "Confirmada",
    pending: "Pendiente",
    completed: "Completada",
    cancelled: "Cancelada",
  };

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.05 }}
      whileHover={{ y: -4, scale: 1.01 }}
      className="group bg-white dark:bg-gray-800 rounded-xl p-5 shadow-md hover:shadow-xl transition-all duration-300 border border-gray-200 dark:border-gray-700 hover:border-indigo-300 dark:hover:border-indigo-600"
    >
      <div className="flex justify-between items-start mb-4">
        <div className="flex-1">
          <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
            {appointment.clientName}
          </h3>
          <div className="space-y-2">
            {appointment.service && (
              <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                <CalendarIcon className="w-4 h-4" />
                <span>{appointment.service.name}</span>
                {appointment.duration && (
                  <span className="flex items-center gap-1 ml-2">
                    <Clock className="w-4 h-4" />
                    {appointment.duration} min
                  </span>
                )}
              </div>
            )}
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-500">
              <Phone className="w-4 h-4" />
              <span>{appointment.clientPhone}</span>
            </div>
          </div>
        </div>
        <div className="text-right ml-4">
          <div className="text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">
            {appointment.time}
          </div>
          <span
            className={`inline-block px-3 py-1 rounded-lg text-xs font-semibold border ${
              statusColors[appointment.status as keyof typeof statusColors] || statusColors.pending
            }`}
          >
            {statusLabels[appointment.status as keyof typeof statusLabels] || "Pendiente"}
          </span>
        </div>
      </div>
    </motion.div>
  );
}

