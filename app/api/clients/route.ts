import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";

// Obtener todos los clientes con su historial
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const clientId = searchParams.get("clientId"); // phone number

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    // Si se solicita un cliente específico, devolver su historial completo
    if (clientId) {
      const appointments = await prisma.appointment.findMany({
        where: {
          userId,
          clientPhone: clientId,
        },
        include: {
          service: {
            select: {
              id: true,
              name: true,
              duration: true,
              price: true,
            },
          },
        },
        orderBy: [
          { date: "desc" },
          { time: "desc" },
        ],
      });

      if (appointments.length === 0) {
        return NextResponse.json(
          { error: "Cliente no encontrado" },
          { status: 404 }
        );
      }

      // Agrupar información del cliente
      const firstAppointment = appointments[0];
      const client = {
        name: firstAppointment.clientName,
        phone: firstAppointment.clientPhone,
        email: firstAppointment.clientEmail,
        totalAppointments: appointments.length,
        totalSpent: appointments
          .filter((apt) => apt.status === "confirmed" || apt.status === "completed")
          .reduce((total, apt) => total + (apt.service?.price || 0), 0),
        lastAppointment: appointments[0]?.date || null,
        appointments,
      };

      return NextResponse.json({ client });
    }

    // Obtener todos los clientes únicos agrupados por teléfono
    const allAppointments = await prisma.appointment.findMany({
      where: { userId },
      include: {
        service: {
          select: {
            id: true,
            name: true,
            duration: true,
            price: true,
          },
        },
      },
      orderBy: [
        { date: "desc" },
        { time: "desc" },
      ],
    });

    // Agrupar por teléfono
    const clientsMap: {
      [key: string]: {
        name: string;
        phone: string;
        email: string | null;
        totalAppointments: number;
        totalSpent: number;
        lastAppointment: string | null;
        appointments: typeof allAppointments;
      };
    } = {};

    allAppointments.forEach((apt) => {
      const phone = apt.clientPhone;
      if (!clientsMap[phone]) {
        clientsMap[phone] = {
          name: apt.clientName,
          phone: apt.clientPhone,
          email: apt.clientEmail,
          totalAppointments: 0,
          totalSpent: 0,
          lastAppointment: null,
          appointments: [],
        };
      }

      clientsMap[phone].totalAppointments++;
      clientsMap[phone].appointments.push(apt);
      
      if (apt.status === "confirmed" || apt.status === "completed") {
        clientsMap[phone].totalSpent += apt.service?.price || 0;
      }

      // Actualizar última cita
      if (!clientsMap[phone].lastAppointment || apt.date > clientsMap[phone].lastAppointment!) {
        clientsMap[phone].lastAppointment = apt.date;
      }
    });

    // Convertir a array y ordenar por última cita
    const clients = Object.values(clientsMap).sort((a, b) => {
      if (!a.lastAppointment) return 1;
      if (!b.lastAppointment) return -1;
      return b.lastAppointment.localeCompare(a.lastAppointment);
    });

    return NextResponse.json({
      clients,
      total: clients.length,
    });
  } catch (error) {
    console.error("Error fetching clients:", error);
    return NextResponse.json(
      { error: "Error al obtener clientes" },
      { status: 500 }
    );
  }
}

