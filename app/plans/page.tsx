"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Check, X, Zap, Crown, Sparkles, CheckCircle2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { AnimatedSection } from "@/components/AnimatedSection";
import { GradientText } from "@/components/GradientText";
import toast from "react-hot-toast";

interface Plan {
  id: string;
  name: string;
  price: number;
  period: string;
  description: string;
  features: string[];
  limitations: string[];
  icon: any;
  color: string;
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: "free",
    name: "Gratis",
    price: 0,
    period: "Siempre gratis",
    description: "Perfecto para empezar y probar todas las funcionalidades básicas",
    icon: Sparkles,
    color: "indigo",
    features: [
      "Hasta 50 citas por mes",
      "1 servicio configurado",
      "Widget embebible básico",
      "Integración con Google Calendar",
      "WhatsApp Bot básico",
      "Dashboard con estadísticas básicas",
      "Notificaciones por email",
      "Soporte por email",
    ],
    limitations: [
      "Sin exportación de reportes PDF",
      "Sin notas privadas de clientes",
      "Sin personalización avanzada del widget",
      "Sin múltiples empleados",
      "Sin API pública",
      "Sin webhooks",
    ],
  },
  {
    id: "soft",
    name: "Soft Plan",
    price: 9900,
    period: "por mes",
    description: "Ideal para negocios pequeños que necesitan más funcionalidades",
    icon: Zap,
    color: "purple",
    popular: true,
    features: [
      "✅ Citas ilimitadas",
      "✅ Servicios ilimitados",
      "✅ Widget embebible personalizable",
      "✅ Integración completa con Google Calendar",
      "✅ WhatsApp Bot avanzado con recordatorios",
      "✅ Dashboard con estadísticas avanzadas y gráficos",
      "✅ Notificaciones por email y WhatsApp",
      "✅ Exportación de reportes PDF",
      "✅ Notas privadas de clientes",
      "✅ Gestión completa de clientes con historial",
      "✅ Buffer time configurable",
      "✅ Personalización de colores del widget",
      "✅ Vista previa del widget en tiempo real",
      "✅ Soporte prioritario por email",
    ],
    limitations: [
      "Sin múltiples empleados",
      "Sin API pública",
      "Sin webhooks personalizados",
      "Sin white-label",
    ],
  },
  {
    id: "pro",
    name: "Pro Plan",
    price: 19900,
    period: "por mes",
    description: "Para negocios grandes que necesitan todas las funcionalidades",
    icon: Crown,
    color: "yellow",
    features: [
      "✅ Todo lo del Soft Plan incluido",
      "✅ Múltiples empleados/profesionales (hasta 10)",
      "✅ Asignación de citas a empleados específicos",
      "✅ Calendarios separados por empleado",
      "✅ Permisos y roles (admin, empleado, vista)",
      "✅ Dashboard por empleado con estadísticas individuales",
      "✅ API pública REST para integraciones personalizadas",
      "✅ Webhooks personalizados para eventos",
      "✅ White-label completo (sin marca AgendaAqui)",
      "✅ Soporte 24/7 por chat y teléfono",
      "✅ Onboarding personalizado con consultor",
      "✅ Integraciones avanzadas (Zoom, Slack, Mailchimp)",
      "✅ Análisis predictivo y reportes avanzados",
      "✅ Backup automático diario",
      "✅ Empleados ilimitados",
    ],
    limitations: [],
  },
];

export default function PlansPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      setUser(JSON.parse(userData));
    }
  }, []);

  const handleSelectPlan = async (planId: string) => {
    if (!user) {
      toast.error("Debes iniciar sesión primero");
      router.push("/login");
      return;
    }

    setLoading(true);
    try {
      // Aquí iría la lógica de actualización del plan
      // Por ahora, solo actualizamos el localStorage
      const updatedUser = { ...user, plan: planId };
      localStorage.setItem("user", JSON.stringify(updatedUser));
      
      toast.success(`¡Plan ${planId === "free" ? "Gratis" : planId === "soft" ? "Soft" : "Pro"} seleccionado!`);
      
      setTimeout(() => {
        router.push("/dashboard");
      }, 1500);
    } catch (error) {
      toast.error("Error al seleccionar el plan");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50 dark:from-gray-950 dark:via-gray-900 dark:to-indigo-950">
      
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
            {user ? (
              <Link href="/dashboard" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600">
                Dashboard
              </Link>
            ) : (
              <div className="flex gap-4">
                <Link href="/login" className="text-gray-700 dark:text-gray-300 hover:text-indigo-600">
                  Iniciar Sesión
                </Link>
                <Link href="/register" className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">
                  Registrarse
                </Link>
              </div>
            )}
          </div>
        </div>
      </motion.nav>

      <div className="pt-32 pb-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <AnimatedSection className="text-center mb-16">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring" }}
              className="inline-block mb-4"
            >
              <GradientText variant="primary" className="text-sm font-semibold uppercase tracking-wider">
                Planes de Precios
              </GradientText>
            </motion.div>
            <h1 className="text-5xl sm:text-6xl font-bold mb-6 text-gray-900 dark:text-white">
              Elige el plan perfecto para tu negocio
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Todos los planes incluyen las funcionalidades esenciales. Elige el que mejor se adapte a tus necesidades.
            </p>
          </AnimatedSection>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-16">
            {plans.map((plan, index) => (
              <motion.div
                key={plan.id}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
                className={`relative ${plan.popular ? "md:-mt-4 md:mb-4" : ""}`}
              >
                {plan.popular && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ type: "spring", delay: 0.2 }}
                    className="absolute -top-4 left-1/2 transform -translate-x-1/2 bg-gradient-to-r from-purple-600 to-pink-600 text-white px-4 py-1 rounded-full text-sm font-semibold shadow-lg z-10"
                  >
                    Más Popular
                  </motion.div>
                )}
                <motion.div
                  whileHover={{ y: -10, scale: 1.02 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card
                    hover
                    className={`h-full ${plan.popular ? "border-2 border-purple-500 shadow-2xl" : ""}`}
                  >
                    <div className="text-center mb-6">
                      <div className={`inline-flex p-4 rounded-2xl bg-${plan.color}-100 dark:bg-${plan.color}-900/30 mb-4`}>
                        <plan.icon className={`w-8 h-8 text-${plan.color}-600 dark:text-${plan.color}-400`} />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
                        {plan.name}
                      </h3>
                      <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">
                        {plan.description}
                      </p>
                      <div className="mb-4">
                        <span className="text-4xl font-bold text-gray-900 dark:text-white">
                          {plan.price === 0 ? "Gratis" : `$${plan.price.toLocaleString('es-CL')}`}
                        </span>
                        {plan.price > 0 && (
                          <span className="text-gray-600 dark:text-gray-400 ml-2">
                            /{plan.period}
                          </span>
                        )}
                      </div>
                    </div>

                    <div className="space-y-4 mb-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 dark:text-white mb-3">
                          Características incluidas:
                        </h4>
                        <ul className="space-y-2">
                          {plan.features.map((feature, i) => (
                            <li key={i} className="flex items-start gap-2 text-sm text-gray-600 dark:text-gray-400">
                              {feature.startsWith("✅") ? (
                                <>
                                  <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                  <span>{feature.replace("✅ ", "")}</span>
                                </>
                              ) : (
                                <>
                                  <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                                  <span>{feature}</span>
                                </>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                      {plan.limitations.length > 0 && (
                        <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                          <h4 className="font-semibold text-gray-900 dark:text-white mb-3 text-sm">
                            No disponible en este plan:
                          </h4>
                          <ul className="space-y-2">
                            {plan.limitations.map((limitation, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-gray-500 dark:text-gray-500">
                                <X className="w-4 h-4 text-gray-400 flex-shrink-0 mt-0.5" />
                                <span>{limitation}</span>
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}
                    </div>

                    <Button
                      variant={plan.popular ? "primary" : "outline"}
                      size="lg"
                      className="w-full group"
                      onClick={() => handleSelectPlan(plan.id)}
                      disabled={loading || user?.plan === plan.id}
                    >
                      {user?.plan === plan.id
                        ? "Plan Actual"
                        : plan.price === 0
                        ? "Comenzar Gratis"
                        : "Seleccionar Plan"}
                      {!user?.plan === plan.id && plan.price > 0 && (
                        <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
                      )}
                    </Button>
                  </Card>
                </motion.div>
              </motion.div>
            ))}
          </div>

          {/* Comparison Table */}
          <AnimatedSection delay={0.4} className="mb-16">
            <Card>
              <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
                Comparación de Planes
              </h2>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="border-b border-gray-200 dark:border-gray-700">
                      <th className="text-left py-4 px-4 font-semibold text-gray-900 dark:text-white">Característica</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-900 dark:text-white">Gratis</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-900 dark:text-white bg-purple-50 dark:bg-purple-900/20">Soft Plan</th>
                      <th className="text-center py-4 px-4 font-semibold text-gray-900 dark:text-white">Pro Plan</th>
                    </tr>
                  </thead>
                  <tbody>
                    {[
                      { feature: "Citas por mes", free: "50", soft: "Ilimitadas", pro: "Ilimitadas" },
                      { feature: "Servicios", free: "1", soft: "Ilimitados", pro: "Ilimitados" },
                      { feature: "Widget personalizable", free: "Básico", soft: "✅", pro: "✅" },
                      { feature: "Exportación PDF", free: "❌", soft: "✅", pro: "✅" },
                      { feature: "Notas de clientes", free: "❌", soft: "✅", pro: "✅" },
                      { feature: "Múltiples empleados", free: "❌", soft: "❌", pro: "✅" },
                      { feature: "API pública", free: "❌", soft: "❌", pro: "✅" },
                      { feature: "Webhooks", free: "❌", soft: "❌", pro: "✅" },
                      { feature: "White-label", free: "❌", soft: "❌", pro: "✅" },
                      { feature: "Soporte", free: "Email", soft: "Prioritario", pro: "24/7" },
                    ].map((row, i) => (
                      <motion.tr
                        key={i}
                        initial={{ opacity: 0, x: -20 }}
                        whileInView={{ opacity: 1, x: 0 }}
                        viewport={{ once: true }}
                        transition={{ delay: i * 0.05 }}
                        className="border-b border-gray-100 dark:border-gray-800 hover:bg-gray-50 dark:hover:bg-gray-800/50"
                      >
                        <td className="py-4 px-4 text-gray-700 dark:text-gray-300">{row.feature}</td>
                        <td className="py-4 px-4 text-center text-gray-600 dark:text-gray-400">{row.free}</td>
                        <td className="py-4 px-4 text-center text-gray-600 dark:text-gray-400 bg-purple-50 dark:bg-purple-900/20">{row.soft}</td>
                        <td className="py-4 px-4 text-center text-gray-600 dark:text-gray-400">{row.pro}</td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </Card>
          </AnimatedSection>

          {/* FAQ Section */}
          <AnimatedSection delay={0.5} className="max-w-3xl mx-auto">
            <Card>
              <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
                Preguntas Frecuentes
              </h2>
              <div className="space-y-6">
                {[
                  {
                    q: "¿Puedo cambiar de plan en cualquier momento?",
                    a: "Sí, puedes cambiar de plan en cualquier momento desde tu dashboard. Los cambios se aplican inmediatamente y solo pagarás la diferencia proporcional.",
                  },
                  {
                    q: "¿Hay período de prueba?",
                    a: "El plan Gratis es nuestra versión de prueba. Puedes usarlo sin límite de tiempo y actualizar cuando necesites más funcionalidades. No requiere tarjeta de crédito.",
                  },
                  {
                    q: "¿Qué métodos de pago aceptan?",
                    a: "Aceptamos tarjetas de crédito, débito (Visa, Mastercard, Amex) y transferencias bancarias. Los pagos se procesan de forma segura mediante Stripe.",
                  },
                  {
                    q: "¿Puedo cancelar mi suscripción?",
                    a: "Sí, puedes cancelar tu suscripción en cualquier momento desde tu dashboard. No hay penalizaciones ni cargos ocultos. Tu cuenta seguirá activa hasta el final del período pagado.",
                  },
                  {
                    q: "¿Qué pasa si supero el límite del plan Gratis?",
                    a: "Si superas el límite de 50 citas, recibirás una notificación para actualizar tu plan. Las citas existentes no se eliminarán, pero no podrás crear nuevas hasta actualizar.",
                  },
                  {
                    q: "¿Los datos están seguros?",
                    a: "Sí, utilizamos encriptación SSL/TLS, cumplimos con GDPR y tenemos certificaciones de seguridad. Tus datos están respaldados diariamente.",
                  },
                ].map((faq, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="border-b border-gray-200 dark:border-gray-700 pb-4"
                  >
                    <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
                      {faq.q}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">{faq.a}</p>
                  </motion.div>
                ))}
              </div>
            </Card>
          </AnimatedSection>
        </div>
      </div>
    </div>
  );
}
