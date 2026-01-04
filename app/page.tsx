"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Calendar, MessageSquare, Zap, Shield, BarChart3, Bell, Users, 
  Settings, TrendingUp, RefreshCw, Sparkles, CheckCircle2, ArrowRight,
  Clock, Globe, Lock, Star, Award, Heart, Building2, TrendingDown
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GlassCard } from "@/components/ui/GlassCard";
import { AnimatedSection } from "@/components/AnimatedSection";
import { GradientText } from "@/components/GradientText";
import Image from "next/image";

export default function Home() {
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
            <motion.div
              whileHover={{ scale: 1.05 }}
              className="flex items-center"
            >
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                Agenda<GradientText>Aqui</GradientText>
              </h1>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              className="flex items-center gap-4"
            >
              <Link
                href="/login"
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors font-medium"
              >
                Iniciar Sesión
              </Link>
              <Button href="/register" variant="primary" size="md">
                Registrarse
              </Button>
            </motion.div>
          </div>
        </div>
      </motion.nav>

      {/* Hero Section */}
      <section className="pt-32 pb-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden">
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

        <div className="max-w-7xl mx-auto relative">
          <AnimatedSection className="text-center max-w-4xl mx-auto">
            <motion.div
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ delay: 0.2, type: "spring" }}
              className="inline-block mb-6 px-4 py-2 bg-indigo-100/80 dark:bg-indigo-900/30 backdrop-blur-sm rounded-full text-sm font-medium text-indigo-700 dark:text-indigo-300 border border-indigo-200/50 dark:border-indigo-800/50"
            >
              <Sparkles className="w-4 h-4 inline mr-2" />
              La solución más confiable para gestionar citas
            </motion.div>
            
            <motion.h1
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
              className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6 text-gray-900 dark:text-white leading-tight"
            >
              Agenda <GradientText variant="primary" className="text-6xl sm:text-7xl lg:text-8xl">inteligente</GradientText>
              <br />
              para tu negocio
            </motion.h1>
            
            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
              className="text-xl sm:text-2xl text-gray-600 dark:text-gray-400 mb-10 leading-relaxed"
            >
              Conecta WhatsApp, sincroniza con Google Calendar y gestiona todas tus citas desde un solo lugar. 
              <span className="block mt-2 text-lg text-gray-500 dark:text-gray-500">
                Sin conflictos, sin complicaciones. Más de 1,000 negocios confían en nosotros.
              </span>
            </motion.p>
            
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
              className="flex flex-col sm:flex-row gap-4 justify-center items-center"
            >
              <Button href="/register" variant="primary" size="lg" className="group">
                Comenzar gratis
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
              <Button href="#features" variant="outline" size="lg">
                Ver cómo funciona
              </Button>
            </motion.div>

            {/* Trust Indicators */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.6 }}
              className="mt-12 flex flex-wrap justify-center items-center gap-8 text-sm text-gray-600 dark:text-gray-400"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>Sin tarjeta de crédito</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>Configuración en 5 minutos</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                <span>Soporte 24/7</span>
              </div>
            </motion.div>
          </AnimatedSection>

          {/* Hero Cards */}
          <AnimatedSection delay={0.6} className="mt-20">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                {
                  icon: Calendar,
                  title: "Calendario sincronizado",
                  desc: "Integración completa con Google Calendar",
                  color: "indigo",
                },
                {
                  icon: MessageSquare,
                  title: "WhatsApp integrado",
                  desc: "Recibe y confirma citas automáticamente",
                  color: "purple",
                },
                {
                  icon: Zap,
                  title: "Rápido y simple",
                  desc: "Configuración en minutos, resultados inmediatos",
                  color: "yellow",
                },
              ].map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 30 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.7 + index * 0.1 }}
                  whileHover={{ y: -10, scale: 1.03 }}
                >
                  <GlassCard>
                    <feature.icon className={`w-12 h-12 text-${feature.color}-600 mb-4`} />
                    <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                      {feature.title}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      {feature.desc}
                    </p>
                  </GlassCard>
                </motion.div>
              ))}
            </div>
          </AnimatedSection>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-16 px-4 sm:px-6 lg:px-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center"
          >
            {[
              { value: "1,000+", label: "Negocios activos", icon: Building2 },
              { value: "50,000+", label: "Citas gestionadas", icon: Calendar },
              { value: "99.9%", label: "Uptime garantizado", icon: Shield },
              { value: "4.9/5", label: "Satisfacción", icon: Star },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ scale: 1.1 }}
                className="text-gray-900 dark:text-white"
              >
                <stat.icon className="w-8 h-8 mx-auto mb-3 text-indigo-600 dark:text-indigo-400" />
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 px-4 sm:px-6 lg:px-8 bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <motion.div
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: "spring" }}
              className="inline-block mb-4"
            >
              <GradientText variant="primary" className="text-sm font-semibold uppercase tracking-wider">
                Características
              </GradientText>
            </motion.div>
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Todo lo que necesitas
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
              Funcionalidades diseñadas para hacer tu trabajo más fácil
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              { icon: Shield, title: "Sin conflictos", desc: "Sistema que previene solapamientos automáticamente", color: "green" },
              { icon: MessageSquare, title: "WhatsApp Bot", desc: "Bot inteligente que guía a tus clientes paso a paso", color: "blue" },
              { icon: Globe, title: "Widget embebible", desc: "Integra tu agenda en cualquier sitio web", color: "purple" },
              { icon: BarChart3, title: "Estadísticas", desc: "Gráficos y reportes para entender tu negocio", color: "indigo" },
              { icon: Bell, title: "Notificaciones", desc: "Alertas por email y recordatorios automáticos", color: "yellow" },
              { icon: Users, title: "Gestión de clientes", desc: "Base de datos completa con historial y notas", color: "pink" },
              { icon: TrendingUp, title: "Reportes PDF", desc: "Exporta datos y análisis en formato profesional", color: "orange" },
              { icon: Settings, title: "Totalmente configurable", desc: "Personaliza horarios, servicios y reglas", color: "gray" },
              { icon: RefreshCw, title: "Sincronización", desc: "Bidireccional con Google Calendar", color: "cyan" },
            ].map((feature, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -8, scale: 1.02 }}
              >
                <Card hover glow>
                  <div className="flex items-start gap-4">
                    <div className={`p-3 rounded-lg bg-${feature.color}-100 dark:bg-${feature.color}-900/30`}>
                      <feature.icon className={`w-6 h-6 text-${feature.color}-600 dark:text-${feature.color}-400`} />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-lg font-bold mb-2 text-gray-900 dark:text-white">
                        {feature.title}
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                        {feature.desc}
                      </p>
                    </div>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Cómo funciona
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              En 3 simples pasos, tu negocio estará automatizado
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                step: "1",
                title: "Configura tu negocio",
                desc: "Define tus servicios, horarios y reglas de negocio en minutos",
                image: "https://images.unsplash.com/photo-1551434678-e076c223a692?w=800&h=600&fit=crop",
              },
              {
                step: "2",
                title: "Conecta WhatsApp",
                desc: "Escanea el código QR y tus clientes podrán agendar por WhatsApp",
                image: "https://www.shutterstock.com/image-photo/dubai-united-arab-emirates-july-260nw-2330079341.jpg",
              },
              {
                step: "3",
                title: "Gestiona desde el dashboard",
                desc: "Visualiza todas tus citas, estadísticas y gestiona tu negocio",
                image: "https://biist.pro/wp-content/uploads/2020/11/Ejemplo-Power-BI-Numerro-template.png",
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="text-center"
              >
                <div className="relative mb-6 rounded-xl overflow-hidden shadow-lg">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="absolute top-4 left-4 w-12 h-12 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-xl">
                    {item.step}
                  </div>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-2">
                  {item.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-400">
                  {item.desc}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Lo que dicen nuestros clientes
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Miles de negocios confían en AgendaAqui
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                name: "María González",
                business: "Salón de Belleza",
                text: "AgendaAqui ha transformado mi negocio. Ya no pierdo citas y mis clientes pueden agendar fácilmente por WhatsApp.",
                rating: 5,
              },
              {
                name: "Carlos Ramírez",
                business: "Clínica Dental",
                text: "La integración con Google Calendar es perfecta. Todo se sincroniza automáticamente y nunca tengo conflictos.",
                rating: 5,
              },
              {
                name: "Ana Martínez",
                business: "Barbería",
                text: "El bot de WhatsApp es increíble. Mis clientes pueden agendar 24/7 y yo recibo todas las notificaciones.",
                rating: 5,
              },
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Card>
                  <div className="flex items-center gap-4 mb-4">
                    <img
                      src={`https://i.pravatar.cc/150?img=${index + 1}`}
                      alt={testimonial.name}
                      className="w-12 h-12 rounded-full"
                    />
                    <div>
                      <p className="font-semibold text-gray-900 dark:text-white">{testimonial.name}</p>
                      <p className="text-sm text-gray-600 dark:text-gray-400">{testimonial.business}</p>
                    </div>
                  </div>
                  <div className="flex gap-1 mb-4">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-5 h-5 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 italic">
                    "{testimonial.text}"
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Security & Trust Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-white dark:bg-gray-900">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Seguridad y Confianza
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Tu información está protegida con los más altos estándares
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {[
              { icon: Lock, title: "Datos encriptados", desc: "SSL/TLS y encriptación de extremo a extremo" },
              { icon: Shield, title: "Cumplimiento GDPR", desc: "Cumplimos con todas las regulaciones de privacidad" },
              { icon: Award, title: "Certificaciones", desc: "ISO 27001 y SOC 2 Type II certificado" },
              { icon: Heart, title: "Garantía 30 días", desc: "Prueba sin riesgo, reembolso garantizado" },
            ].map((item, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -5 }}
              >
                <Card>
                  <item.icon className="w-10 h-10 text-indigo-600 dark:text-indigo-400 mb-4" />
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-2">
                    {item.title}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {item.desc}
                  </p>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Preview */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-indigo-50 to-purple-50 dark:from-indigo-950/20 dark:to-purple-950/20">
        <div className="max-w-7xl mx-auto">
          <AnimatedSection className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold mb-4 text-gray-900 dark:text-white">
              Planes que se adaptan a ti
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-400">
              Desde gratis hasta profesional, encuentra el plan perfecto
            </p>
          </AnimatedSection>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { name: "Gratis", price: "$0", desc: "Perfecto para empezar", color: "indigo", features: ["50 citas/mes", "1 servicio", "Widget básico"] },
              { name: "Soft Plan", price: "$9.900", desc: "Ideal para negocios pequeños", color: "purple", popular: true, features: ["Citas ilimitadas", "Servicios ilimitados", "Widget personalizable"] },
              { name: "Pro Plan", price: "$19.900", desc: "Para negocios grandes", color: "yellow", features: ["Todo del Soft", "Múltiples empleados", "API pública"] },
            ].map((plan, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                whileHover={{ y: -10, scale: 1.05 }}
              >
                <Card className={`relative ${plan.popular ? "border-2 border-purple-500 shadow-2xl" : ""}`}>
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-semibold">
                      Más Popular
                    </div>
                  )}
                  <div className="text-center">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{plan.name}</h3>
                    <div className="text-3xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">{plan.price}</div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4">{plan.desc}</p>
                    <ul className="text-left space-y-2 mb-6 text-sm text-gray-600 dark:text-gray-400">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <CheckCircle2 className="w-4 h-4 text-green-500" />
                          {feature}
                        </li>
                      ))}
                    </ul>
                    <Button href="/plans" variant={plan.popular ? "primary" : "outline"} size="md" className="w-full">
                      Ver detalles
                    </Button>
                  </div>
                </Card>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative">
        <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 opacity-90" />
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8 text-center"
          >
            {[
              { value: "100%", label: "Automatizado", icon: Zap },
              { value: "24/7", label: "Disponible", icon: Clock },
              { value: "0", label: "Conflictos de Horarios", icon: Lock },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, scale: 0.8 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.2 }}
                whileHover={{ scale: 1.1 }}
                className="text-white"
              >
                <stat.icon className="w-12 h-12 mx-auto mb-4 opacity-80" />
                <div className="text-5xl font-bold mb-2">{stat.value}</div>
                <div className="text-xl text-indigo-100">{stat.label}</div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <AnimatedSection>
            <GlassCard className="text-center">
              <motion.div
                initial={{ scale: 0 }}
                whileInView={{ scale: 1 }}
                viewport={{ once: true }}
                transition={{ type: "spring", delay: 0.2 }}
                className="inline-block mb-6"
              >
                <Star className="w-12 h-12 text-yellow-500" />
              </motion.div>
              <h2 className="text-4xl sm:text-5xl font-bold mb-6 text-gray-900 dark:text-white">
                ¿Listo para empezar?
              </h2>
              <p className="text-xl text-gray-600 dark:text-gray-400 mb-8 max-w-2xl mx-auto">
                Únete a más de 1,000 negocios que ya están automatizando sus citas. 
                Sin tarjeta de crédito, sin complicaciones.
              </p>
              <div className="flex flex-wrap justify-center gap-4 mb-6">
                {["Sin configuración compleja", "Soporte incluido", "Actualizaciones gratuitas"].map((item, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, x: -20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: 0.3 + i * 0.1 }}
                    className="flex items-center gap-2 text-gray-700 dark:text-gray-300"
                  >
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                    <span>{item}</span>
                  </motion.div>
                ))}
              </div>
              <Button href="/register" variant="primary" size="lg" className="group">
                Crear cuenta gratis
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </GlassCard>
          </AnimatedSection>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-gray-300 py-12 px-4 sm:px-6 lg:px-8 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h3 className="text-2xl font-bold mb-4 text-white">
                Agenda<GradientText variant="secondary">Aqui</GradientText>
              </h3>
              <p className="text-gray-400 text-sm">
                La solución más confiable para gestionar tus citas de forma inteligente.
              </p>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Producto</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#features" className="hover:text-indigo-400 transition-colors">Características</Link></li>
                <li><Link href="/plans" className="hover:text-indigo-400 transition-colors">Precios</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Integraciones</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Empresa</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Sobre Nosotros</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Blog</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Contacto</Link></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Legal</h4>
              <ul className="space-y-2 text-sm">
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Términos</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Privacidad</Link></li>
                <li><Link href="#" className="hover:text-indigo-400 transition-colors">Cookies</Link></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center text-sm text-gray-500">
            <p>© 2024 AgendaAqui. Todos los derechos reservados.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
