import { NextResponse } from "next/server";
import { prisma, setUserContext } from "@/lib/prisma";
import { jsPDF } from "jspdf";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const userId = searchParams.get("userId");
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    if (!userId) {
      return NextResponse.json(
        { error: "userId es requerido" },
        { status: 400 }
      );
    }

    await setUserContext(userId);

    // Obtener usuario
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      return NextResponse.json(
        { error: "Usuario no encontrado" },
        { status: 404 }
      );
    }

    // Obtener citas en el rango de fechas
    const where: any = { userId };
    if (startDate && endDate) {
      where.date = {
        gte: startDate,
        lte: endDate,
      };
    }

    const appointments = await prisma.appointment.findMany({
      where,
      include: {
        service: true,
      },
      orderBy: [
        { date: "asc" },
        { time: "asc" },
      ],
    });

    // Calcular estadísticas
    const totalAppointments = appointments.length;
    const confirmedAppointments = appointments.filter(
      (apt) => apt.status === "confirmed"
    ).length;
    const completedAppointments = appointments.filter(
      (apt) => apt.status === "completed"
    ).length;
    const cancelledAppointments = appointments.filter(
      (apt) => apt.status === "cancelled"
    ).length;

    const totalRevenue = appointments
      .filter((apt) => apt.status === "confirmed" || apt.status === "completed")
      .reduce((total, apt) => total + (apt.service?.price || 0), 0);

    // Crear PDF
    const doc = new jsPDF();
    let yPos = 20;

    // Título
    doc.setFontSize(20);
    doc.text("Reporte de Citas", 105, yPos, { align: "center" });
    yPos += 10;

    // Información del negocio
    doc.setFontSize(12);
    doc.text(`Negocio: ${user.businessName || user.name}`, 20, yPos);
    yPos += 7;
    doc.text(`Email: ${user.email}`, 20, yPos);
    yPos += 7;
    doc.text(
      `Período: ${startDate || "Todo"} - ${endDate || "Hoy"}`,
      20,
      yPos
    );
    yPos += 10;

    // Estadísticas
    doc.setFontSize(14);
    doc.text("Estadísticas", 20, yPos);
    yPos += 8;
    doc.setFontSize(10);
    doc.text(`Total de citas: ${totalAppointments}`, 20, yPos);
    yPos += 6;
    doc.text(`Confirmadas: ${confirmedAppointments}`, 20, yPos);
    yPos += 6;
    doc.text(`Completadas: ${completedAppointments}`, 20, yPos);
    yPos += 6;
    doc.text(`Canceladas: ${cancelledAppointments}`, 20, yPos);
    yPos += 6;
    doc.text(`Ingresos estimados: $${totalRevenue.toLocaleString("es-CL")}`, 20, yPos);
    yPos += 10;

    // Tabla de citas
    if (appointments.length > 0) {
      doc.setFontSize(14);
      doc.text("Detalle de Citas", 20, yPos);
      yPos += 8;

      // Encabezados de tabla
      doc.setFontSize(9);
      doc.setFont(undefined, "bold");
      doc.text("Fecha", 20, yPos);
      doc.text("Hora", 50, yPos);
      doc.text("Cliente", 70, yPos);
      doc.text("Servicio", 120, yPos);
      doc.text("Estado", 160, yPos);
      doc.text("Precio", 180, yPos);
      yPos += 6;

      doc.setFont(undefined, "normal");
      doc.setDrawColor(200, 200, 200);
      doc.line(20, yPos - 2, 190, yPos - 2);

      // Filas de citas
      appointments.forEach((apt) => {
        if (yPos > 270) {
          doc.addPage();
          yPos = 20;
        }

        doc.text(apt.date, 20, yPos);
        doc.text(apt.time, 50, yPos);
        doc.text(apt.clientName.substring(0, 20), 70, yPos);
        doc.text((apt.service?.name || "N/A").substring(0, 15), 120, yPos);
        doc.text(apt.status, 160, yPos);
        doc.text(
          apt.service?.price
            ? `$${apt.service.price.toLocaleString("es-CL")}`
            : "-",
          180,
          yPos
        );
        yPos += 6;
      });
    }

    // Generar buffer del PDF
    const pdfBuffer = Buffer.from(doc.output("arraybuffer"));

    // Retornar PDF
    return new NextResponse(pdfBuffer, {
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="reporte-citas-${Date.now()}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating report:", error);
    return NextResponse.json(
      { error: "Error al generar el reporte" },
      { status: 500 }
    );
  }
}

