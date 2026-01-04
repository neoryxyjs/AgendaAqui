import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    // Obtener todas las citas del usuario
    const appointments = await prisma.appointment.findMany({
      where: { userId },
      include: {
        service: true,
      },
      orderBy: { date: "desc" },
    });

    // Estadísticas básicas
    const totalAppointments = appointments.length;
    const confirmedAppointments = appointments.filter(
      (apt) => apt.status === "confirmed"
    ).length;
    const pendingAppointments = appointments.filter(
      (apt) => apt.status === "pending"
    ).length;
    const cancelledAppointments = appointments.filter(
      (apt) => apt.status === "cancelled"
    ).length;
    const completedAppointments = appointments.filter(
      (apt) => apt.status === "completed"
    ).length;

    // Citas de hoy
    const today = new Date().toISOString().split("T")[0];
    const todayAppointments = appointments.filter(
      (apt) => apt.date === today && apt.status !== "cancelled"
    ).length;

    // Citas de esta semana
    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - startOfWeek.getDay());
    startOfWeek.setHours(0, 0, 0, 0);
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 6);
    endOfWeek.setHours(23, 59, 59, 999);

    const weekAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      return (
        aptDate >= startOfWeek &&
        aptDate <= endOfWeek &&
        apt.status !== "cancelled"
      );
    }).length;

    // Citas de este mes
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);
    const endOfMonth = new Date(startOfMonth);
    endOfMonth.setMonth(endOfMonth.getMonth() + 1);
    endOfMonth.setDate(0);
    endOfMonth.setHours(23, 59, 59, 999);

    const monthAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      return (
        aptDate >= startOfMonth &&
        aptDate <= endOfMonth &&
        apt.status !== "cancelled"
      );
    }).length;

    // Ingresos estimados (solo citas confirmadas/completadas)
    const estimatedRevenue = appointments
      .filter((apt) => apt.status === "confirmed" || apt.status === "completed")
      .reduce((total, apt) => {
        return total + (apt.service?.price || 0);
      }, 0);

    // Ingresos por semana (últimos 30 días)
    const last30Days = new Date();
    last30Days.setDate(last30Days.getDate() - 30);
    const revenueByWeek: Array<{ date: string; revenue: number }> = [];
    
    for (let week = 0; week < 4; week++) {
      const weekStart = new Date(last30Days);
      weekStart.setDate(weekStart.getDate() + (week * 7));
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 6);
      weekEnd.setHours(23, 59, 59, 999);

      const weekRevenue = appointments
        .filter((apt) => {
          const aptDate = new Date(apt.date);
          return (
            aptDate >= weekStart &&
            aptDate <= weekEnd &&
            (apt.status === "confirmed" || apt.status === "completed")
          );
        })
        .reduce((total, apt) => total + (apt.service?.price || 0), 0);

      revenueByWeek.push({
        date: `Sem ${week + 1}`,
        revenue: weekRevenue,
      });
    }

    // Servicios más populares
    const serviceCounts: { [key: string]: { name: string; count: number; revenue: number } } = {};
    appointments
      .filter((apt) => apt.status !== "cancelled" && apt.service)
      .forEach((apt) => {
        const serviceId = apt.serviceId || "unknown";
        const serviceName = apt.service?.name || "Sin servicio";
        if (!serviceCounts[serviceId]) {
          serviceCounts[serviceId] = {
            name: serviceName,
            count: 0,
            revenue: 0,
          };
        }
        serviceCounts[serviceId].count++;
        serviceCounts[serviceId].revenue += apt.service?.price || 0;
      });

    const popularServices = Object.values(serviceCounts)
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);

    // Citas por día de la semana (últimos 30 días)
    // Reutilizamos last30Days definido anteriormente
    const recentAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      return aptDate >= last30Days && apt.status !== "cancelled";
    });

    const appointmentsByDay: { [key: string]: number } = {
      domingo: 0,
      lunes: 0,
      martes: 0,
      miércoles: 0,
      jueves: 0,
      viernes: 0,
      sábado: 0,
    };

    recentAppointments.forEach((apt) => {
      const date = new Date(apt.date);
      const dayName = date.toLocaleDateString("es-ES", { weekday: "long" });
      appointmentsByDay[dayName] = (appointmentsByDay[dayName] || 0) + 1;
    });

    // Tasa de ocupación (últimos 7 días)
    const last7Days = new Date();
    last7Days.setDate(last7Days.getDate() - 7);
    const last7DaysAppointments = appointments.filter((apt) => {
      const aptDate = new Date(apt.date);
      return (
        aptDate >= last7Days &&
        apt.status !== "cancelled" &&
        apt.status !== "completed"
      );
    });

    // Calcular horas totales trabajadas vs horas disponibles
    const totalMinutesBooked = last7DaysAppointments.reduce(
      (total, apt) => total + apt.duration,
      0
    );
    const totalHoursBooked = totalMinutesBooked / 60;

    // Estimación: asumiendo 8 horas por día de trabajo = 56 horas semanales
    const estimatedAvailableHours = 56;
    const occupancyRate = estimatedAvailableHours > 0
      ? Math.round((totalHoursBooked / estimatedAvailableHours) * 100)
      : 0;

    return NextResponse.json({
      stats: {
        total: totalAppointments,
        confirmed: confirmedAppointments,
        pending: pendingAppointments,
        cancelled: cancelledAppointments,
        completed: completedAppointments,
        today: todayAppointments,
        week: weekAppointments,
        month: monthAppointments,
        estimatedRevenue,
        revenueByWeek,
        popularServices,
        appointmentsByDay,
        occupancyRate,
        totalHoursBooked: Math.round(totalHoursBooked * 10) / 10,
      },
    });
  } catch (error) {
    console.error("Error fetching stats:", error);
    return NextResponse.json(
      { error: "Error al obtener estadísticas" },
      { status: 500 }
    );
  }
}

