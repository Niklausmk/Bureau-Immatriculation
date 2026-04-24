"use client"

import React from "react"
import { Button } from "@/components/ui/button"
import { Shield, Clock, FileText, CheckCircle, Star, ArrowRight, Users, Award, Phone, Mail, MapPin, TrendingUp, Zap, Globe, HeadphonesIcon, ChevronDown, ChevronUp, Euro, Calendar, Truck, Car, FileCheck, CreditCard, UserCheck, BadgeCheck, Clipboard, Timer, Send, Download, Building2, Scale, Gavel } from "lucide-react"
import Link from "next/link"
import { motion } from "framer-motion"
import { useInView } from "framer-motion"
import { useRef, useState } from "react"
import { OrderNowButton } from "@/components/order-form-provider"
import { CarteGriseSimulator } from "@/components/carte-grise-simulator"

const fadeInUp = {
  initial: { opacity: 0, y: 60 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.6 },
}

const staggerContainer = {
  animate: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

function AnimatedSection({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true, margin: "-100px" })

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 60 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 60 }}
      transition={{ duration: 0.6 }}
      className={className}
    >
      {children}
    </motion.div>
  )
}

function AnimatedCounter({ end, duration = 2 }: { end: number; duration?: number }) {
  const [count, setCount] = useState(0)
  const ref = useRef(null)
  const isInView = useInView(ref, { once: true })

  React.useEffect(() => {
    if (isInView) {
      let startTime: number
      const animate = (currentTime: number) => {
        if (!startTime) startTime = currentTime
        const progress = Math.min((currentTime - startTime) / (duration * 1000), 1)
        setCount(Math.floor(progress * end))
        if (progress < 1) {
          requestAnimationFrame(animate)
        }
      }
      requestAnimationFrame(animate)
    }
  }, [isInView, end, duration])

  return <span ref={ref}>{count.toLocaleString()}</span>
}

function FAQItem({ question, answer }: { question: string; answer: string }) {
  const [isOpen, setIsOpen] = useState(false)

  return (
    <div className="border border-border rounded-lg overflow-hidden">
      <button
        className="w-full px-6 py-4 text-left flex justify-between items-center hover:bg-muted/50 transition-colors"
        onClick={() => setIsOpen(!isOpen)}
      >
        <span className="font-semibold">{question}</span>
        {isOpen ? <ChevronUp className="h-5 w-5" /> : <ChevronDown className="h-5 w-5" />}
      </button>
      {isOpen && (
        <div className="px-6 pb-4 text-muted-foreground">
          {answer}
        </div>
      )}
    </div>
  )
}

export default function ClientPage() {
  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center justify-center overflow-hidden">
        {/* Background with sophisticated overlay */}
        <div className="absolute inset-0">
          <div
            className="absolute inset-0 bg-cover bg-center bg-no-repeat"
            style={{
              backgroundImage: `url('/european-car-registration-office-professional.jpg')`,
            }}
          />
          <div className="absolute inset-0 gradient-overlay" />
          
          {/* Floating elements for visual interest */}
          <div className="absolute top-20 left-10 w-20 h-20 bg-white/10 rounded-full blur-xl animate-pulse" />
          <div className="absolute top-40 right-20 w-32 h-32 bg-blue-400/20 rounded-full blur-2xl animate-bounce" style={{ animationDuration: '3s' }} />
          <div className="absolute bottom-40 left-20 w-16 h-16 bg-white/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '1s' }} />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <motion.div
            className="space-y-8 max-w-[1600px] mx-auto"
            initial={{ opacity: 0, y: 60 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: "easeOut" }}
          >
            <motion.h1
              className="mx-auto max-w-5xl text-5xl lg:text-7xl font-bold text-balance leading-tight"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.4 }}
            >
              Carte grise en ligne{" "}
              <span className="bg-gradient-to-r from-white to-white/80 bg-clip-text text-transparent">partout en France</span>
              <br />
              <span className="text-3xl lg:text-5xl font-normal text-white/90">Service national agréé SIV pour vos démarches d'immatriculation</span>
            </motion.h1>

            <motion.p
              className="mx-auto max-w-3xl text-xl lg:text-2xl text-white/80 text-pretty leading-relaxed"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.6 }}
            >
              Bureau Immatriculation vous accompagne pour votre carte grise, changement de titulaire, duplicata, changement d'adresse, véhicule importé et CPI WW. Le service est disponible partout en France, tandis que nos pages par ville renforcent votre recherche locale.
            </motion.p>

            <motion.div
              className="pt-6"
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 0.8 }}
            >
              <CarteGriseSimulator />
            </motion.div>

            <motion.div
              className="flex flex-wrap items-center justify-center gap-8 pt-12"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1 }}
            >
              {[
                { icon: BadgeCheck, text: "Service agréé", color: "text-green-400" },
                { icon: Timer, text: "Traitement 24-48h", color: "text-blue-400" },
                { icon: Shield, text: "Données sécurisées", color: "text-white" },
              ].map((item, index) => (
                <div
                  key={index}
                  className="flex items-center gap-3 text-white/90 backdrop-blur-sm bg-white/10 px-4 py-2 rounded-full hover:bg-white/20 transition-colors"
                >
                  <item.icon className={`h-5 w-5 ${item.color}`} />
                  <span className="font-medium">{item.text}</span>
                </div>
              ))}
            </motion.div>

            {/* Hero kept intentionally focused on national positioning */}

            {/* Trust badges removed from hero section */}
          </motion.div>

          {/* Scroll indicator removed */}
        </div>
      </section>

      {/* Statistics Section */}
      <AnimatedSection className="border-t border-slate-200 bg-slate-50 py-12 text-[#0f4f74]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid rounded-2xl border border-cyan-100 bg-gradient-to-b from-cyan-50 to-white px-6 py-8 shadow-sm md:grid-cols-4 gap-8 text-center">
            {[
              { number: 1000, label: "Dossiers traités", suffix: "+" },
              { number: 98, label: "Taux de satisfaction", suffix: "%" },
              { number: 24, label: "Délai moyen", suffix: "h" },
              { number: 10, label: "Années d'expérience", suffix: "+" },
            ].map((stat, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="group"
              >
                <div className="text-4xl lg:text-5xl font-bold mb-2 group-hover:scale-110 transition-transform">
                  <AnimatedCounter end={stat.number} />
                  {stat.suffix}
                </div>
                <div className="text-slate-700 text-lg">{stat.label}</div>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* Pricing transparency section removed; CPI WW Standard moved to Services */}

      {/* Legacy local SEO block intentionally removed from homepage */}

      {/* Services Section */}
      <AnimatedSection className="py-32 bg-gradient-to-br from-slate-50 to-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Nos Services</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Découvrez notre gamme complète de services d'immatriculation et de carte grise
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* CPI WW Standard Service */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                    Service Individuel
                  </span>
                  <Car className="h-6 w-6 text-blue-600 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                <h3 className="text-xl font-bold mb-3 group-hover:text-blue-600 transition-colors duration-300">
                  Carte Grise
                </h3>
                
                <p className="text-gray-600 mb-4">
                  Changement de titulaire, duplicata, changement d'adresse et autres démarches carte grise pour tous types de véhicules.
                </p>
                
                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"39,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>
                
                <OrderNowButton className="w-full" serviceType="Carte grise">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>
            {/* Carte Grise Service */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-green-100 text-green-800">
                    Service Individuel
                  </span>
                  <FileText className="h-6 w-6 text-green-600 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                <h3 className="text-xl font-bold mb-3 group-hover:text-green-600 transition-colors duration-300">
                  CPI WW Standard
                </h3>
                
                <p className="text-gray-600 mb-4">
                  Certificat provisoire d'immatriculation (WW) pour véhicules importés. Traitement 24–48h.
                </p>
                
                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"99,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>
                
                <OrderNowButton className="w-full" serviceType="CPI WW Standard">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            {/* Changement d'adresse Service */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-purple-100 text-purple-800">
                    Service Individuel
                  </span>
                  <MapPin className="h-6 w-6 text-purple-600 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                <h3 className="text-xl font-bold mb-3 group-hover:text-purple-600 transition-colors duration-300">
                  Changement d'adresse
                </h3>
                
                <p className="text-gray-600 mb-4">
                  Mise à jour de votre adresse sur votre carte grise.
                </p>
                
                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"19,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>
                
                <OrderNowButton className="w-full" serviceType="Changement d’adresse">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            {/* Déclaration d'achat Service */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-orange-100 text-orange-800">
                    Service Individuel
                  </span>
                  <Clipboard className="h-6 w-6 text-orange-600 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                <h3 className="text-xl font-bold mb-3 group-hover:text-orange-600 transition-colors duration-300">
                  Déclaration d'achat
                </h3>
                
                <p className="text-gray-600 mb-4">
                  Déclaration officielle d'achat de véhicule.
                </p>
                
                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"19,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>
                
                <OrderNowButton className="w-full" serviceType="Déclaration d’achat">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            {/* Cessions de véhicule Service */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.4 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-teal-100 text-teal-800">
                    Service Individuel
                  </span>
                  <UserCheck className="h-6 w-6 text-teal-600 group-hover:scale-110 transition-transform duration-300" />
                </div>
                
                <h3 className="text-xl font-bold mb-3 group-hover:text-teal-600 transition-colors duration-300">
                  Cessions de véhicule
                </h3>
                
                <p className="text-gray-600 mb-4">
                  Formalités de cession pour la vente de votre véhicule.
                </p>
                
                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"19,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>
                
                <OrderNowButton className="w-full" serviceType="Cession">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
              </motion.div>

            {/* Quitus Fiscal Service */}
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.5 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-amber-100 text-amber-800">
                    Service Individuel
                  </span>
                  <FileCheck className="h-6 w-6 text-amber-600 group-hover:scale-110 transition-transform duration-300" />
                </div>

                <h3 className="text-xl font-bold mb-3 group-hover:text-amber-600 transition-colors duration-300">
                  Quitus Fiscal
                </h3>

                <p className="text-gray-600 mb-4">
                  Obtention du Quitus Fiscal pour véhicule importé.
                </p>

                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"39,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>

                <OrderNowButton className="w-full" serviceType="Quitus Fiscal">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.6 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-rose-100 text-rose-800">
                    Service Individuel
                  </span>
                  <Gavel className="h-6 w-6 text-rose-600 group-hover:scale-110 transition-transform duration-300" />
                </div>

                <h3 className="text-xl font-bold mb-3 group-hover:text-rose-600 transition-colors duration-300">
                  Lever d'immobilisation
                </h3>

                <p className="text-gray-600 mb-4">
                  Démarche pour faire lever l'immobilisation administrative de votre véhicule.
                </p>

                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"69,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>

                <OrderNowButton className="w-full" serviceType="Lever d'immobilisation">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.7 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-cyan-100 text-cyan-800">
                    Service Individuel
                  </span>
                  <FileText className="h-6 w-6 text-cyan-600 group-hover:scale-110 transition-transform duration-300" />
                </div>

                <h3 className="text-xl font-bold mb-3 group-hover:text-cyan-600 transition-colors duration-300">
                  Duplicata de carte grise
                </h3>

                <p className="text-gray-600 mb-4">
                  Remplacement de votre carte grise en cas de perte, vol ou détérioration.
                </p>

                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"63,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>

                <OrderNowButton className="w-full" serviceType="Duplicata de carte grise">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.8 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-pink-100 text-pink-800">
                    Service Individuel
                  </span>
                  <Scale className="h-6 w-6 text-pink-600 group-hover:scale-110 transition-transform duration-300" />
                </div>

                <h3 className="text-xl font-bold mb-3 group-hover:text-pink-600 transition-colors duration-300">
                  Succession - héritage
                </h3>

                <p className="text-gray-600 mb-4">
                  Mise à jour de la carte grise après succession ou héritage du véhicule.
                </p>

                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"49,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>

                <OrderNowButton className="w-full" serviceType="Succession - héritage">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.9 }}
              viewport={{ once: true }}
              className="flex flex-col bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
            >
              <div className="flex flex-1 flex-col p-6">
                <div className="flex items-center justify-between mb-4">
                  <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-indigo-100 text-indigo-800">
                    Service Individuel
                  </span>
                  <Users className="h-6 w-6 text-indigo-600 group-hover:scale-110 transition-transform duration-300" />
                </div>

                <h3 className="text-xl font-bold mb-3 group-hover:text-indigo-600 transition-colors duration-300">
                  2 places à 5 places
                </h3>

                <p className="text-gray-600 mb-4">
                  Transformation du nombre de places assises et mise a jour de la carte grise apres modification du vehicule.
                </p>

                <div className="mt-auto flex items-center justify-between mb-4">
                  <span className="text-2xl font-bold text-primary">{"59,95\u00a0\u20ac"}</span>
                  <span className="text-muted-foreground">TTC</span>
                </div>

                <OrderNowButton className="w-full" serviceType="2 places à 5 places">
                  Commander
                  <ArrowRight className="ml-2 h-4 w-4" />
                </OrderNowButton>
              </div>
            </motion.div>
          </div>

          <div className="text-center mt-12">
            <OrderNowButton size="lg" className="bg-primary hover:bg-primary/90" serviceType="Nos services">
              Voir tous nos services
              <ArrowRight className="ml-2 h-5 w-5" />
            </OrderNowButton>
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="py-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-balance">Votre carte grise en 3 étapes</h2>
              <p className="text-xl text-muted-foreground max-w-2xl mx-auto leading-relaxed">
                Un parcours simple et sécurisé pour lancer votre dossier de carte grise partout en France
              </p>
            </motion.div>
          </div>

          <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            {[
              {
                step: "01",
                title: "Envoi des documents",
                desc: "Transmettez vos justificatifs via notre interface sécurisée pour démarrer votre demande de carte grise",
                icon: Send,
              },
              {
                step: "02",
                title: "Vérification du dossier",
                desc: "Notre équipe contrôle les pièces, sécurise le dépôt et vous accompagne si un document manque",
                icon: FileCheck,
              },
              {
                step: "03",
                title: "Réception et suivi",
                desc: "Recevez votre dossier validé rapidement, avec suivi clair pour votre carte grise ou votre CPI WW",
                icon: Download,
              },
            ].map((item, index) => (
              <motion.div
                key={index}
                className="relative"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.2 }}
                viewport={{ once: true }}
              >
                <div className="card-premium text-center h-full group hover:shadow-xl hover:-translate-y-2 transition-all duration-300">
                  <div className="relative mb-8">
                    <div className="w-20 h-20 mx-auto bg-gradient-to-br from-primary to-blue-600 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <item.icon className="h-10 w-10 text-primary-foreground" />
                    </div>
                    <div className="absolute -top-4 -right-4 bg-gradient-to-br from-accent to-blue-200 text-accent-foreground w-12 h-12 rounded-full flex items-center justify-center font-bold text-lg shadow-lg">
                      {item.step}
                    </div>
                  </div>
                  <h3 className="text-2xl font-bold mb-4">{item.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{item.desc}</p>
                </div>

                {/* Connection line */}
                {index < 2 && (
                  <div className="hidden lg:block absolute top-1/2 -right-6 w-12 h-0.5 bg-gradient-to-r from-primary to-transparent transform -translate-y-1/2" />
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      {/* Enhanced Features Section */}
      <AnimatedSection className="py-32 bg-gradient-to-br from-muted/30 to-accent/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Pourquoi choisir notre service carte grise ?</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Une solution pensée pour traiter vos démarches d'immatriculation rapidement, clairement et partout en France.
            </p>
          </div>

          <motion.div
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
            variants={staggerContainer}
            initial="initial"
            whileInView="animate"
            viewport={{ once: true }}
          >
            {[
              {
                icon: Scale,
                title: "Service agréé SIV",
                description: "Habilitation officielle n° 279558 pour toutes vos démarches d'immatriculation",
                color: "from-green-500 to-emerald-600",
              },
              {
                icon: Timer,
                title: "Traitement ultra-rapide",
                description: "Traitement rapide de vos dossiers carte grise, duplicata et immatriculation temporaire",
                color: "from-yellow-500 to-orange-600",
              },
              {
                icon: Car,
                title: "Interface moderne",
                description: "Plateforme intuitive et accompagnement personnalisé à chaque étape",
                color: "from-blue-500 to-cyan-600",
              },
              {
                icon: Building2,
                title: "Expertise reconnue",
                description: "Plus de 10 ans d'expérience sur les véhicules français, importés, neufs et d'occasion",
                color: "from-purple-500 to-indigo-600",
              },
              {
                icon: HeadphonesIcon,
                title: "Support premium",
                description: "Équipe dédiée disponible pour répondre à toutes vos questions",
                color: "from-pink-500 to-rose-600",
              },
              {
                icon: Gavel,
                title: "Conformité garantie",
                description: "Respect strict de la réglementation française et européenne",
                color: "from-teal-500 to-green-600",
              },
            ].map((benefit, index) => (
              <motion.div key={index} variants={fadeInUp}>
                <div className="card-premium h-full group hover:shadow-2xl hover:-translate-y-3 transition-all duration-500">
                  <div className={`bg-gradient-to-br ${benefit.color} w-16 h-16 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform shadow-lg`}>
                    <benefit.icon className="h-8 w-8 text-white" />
                  </div>
                  <h3 className="text-xl font-bold mb-4 group-hover:text-primary transition-colors">{benefit.title}</h3>
                  <p className="text-muted-foreground leading-relaxed">{benefit.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </AnimatedSection>



      <AnimatedSection className="py-32 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Ils nous font confiance</h2>
            <p className="text-xl text-muted-foreground">Découvrez les témoignages de nos clients satisfaits</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Marie Dubois",
                role: "Particulier",
                content:
                  "Mon changement de titulaire a été traité rapidement. L'équipe répond vite et le dossier a été pris en charge sans complication.",
                rating: 5,
              },
              {
                name: "Jean-Pierre Martin",
                role: "Professionnel auto",
                content:
                  "Très bon suivi pour nos dossiers de véhicules importés. Les pièces sont vérifiées en amont et le traitement reste fluide.",
                rating: 5,
              },
              {
                name: "Sophie Laurent",
                role: "Importateur",
                content:
                  "Interface simple, tarifs clairs et excellent accompagnement. C'est un vrai gain de temps pour les démarches carte grise.",
                rating: 5,
              },
            ].map((testimonial, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="card-premium h-full">
                  <div className="flex mb-6">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="h-5 w-5 text-yellow-400 fill-current" />
                    ))}
                  </div>
                  <p className="text-muted-foreground mb-6 italic text-lg leading-relaxed">"{testimonial.content}"</p>
                  <div className="border-t border-border pt-4">
                    <p className="font-bold text-lg">{testimonial.name}</p>
                    <p className="text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

   

      {/* Resources Section */}
      <AnimatedSection className="py-32 bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Démarches et ressources carte grise</h2>
            <p className="text-xl text-muted-foreground">
              Retrouvez les pages les plus utiles pour vos formalités partout en France
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                title: "Carte grise",
                category: "Démarche",
                excerpt: "Lancez votre dossier pour un changement de titulaire, un duplicata ou un changement d'adresse.",
                destination: "Page service",
                icon: <FileText className="h-6 w-6" />,
                href: "/carte-grise"
              },
              {
                title: "Véhicules importés",
                category: "Import",
                excerpt: "Préparez l'immatriculation d'un véhicule importé avec accompagnement sur les pièces et le traitement.",
                destination: "Page service",
                icon: <Globe className="h-6 w-6" />,
                href: "/vehicules-importes"
              },
              {
                title: "Immatriculation temporaire",
                category: "CPI WW",
                excerpt: "Consultez notre solution d'immatriculation temporaire pour véhicules importés et besoins urgents.",
                destination: "Page service",
                icon: <Car className="h-6 w-6" />,
                href: "/immatriculation-temporaire"
              },
              {
                title: "Plaques WW",
                category: "Service",
                excerpt: "Accedez aux formalites liees aux plaques WW et aux solutions temporaires associees.",
                destination: "Page service",
                icon: <Truck className="h-6 w-6" />,
                href: "/plaques-ww"
              },
              {
                title: "Guide et FAQ",
                category: "Aide",
                excerpt: "Consultez nos réponses pratiques sur les documents à fournir, les délais et les cas particuliers.",
                destination: "Page support",
                icon: <FileCheck className="h-6 w-6" />,
                href: "/guide"
              },
              {
                title: "Tous nos services",
                category: "Catalogue",
                excerpt: "Découvrez l'ensemble des démarches disponibles pour particuliers et professionnels de l'automobile.",
                destination: "Page service",
                icon: <BadgeCheck className="h-6 w-6" />,
                href: "/services"
              }
            ].map((resource, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="bg-white rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden group"
              >
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <span className="inline-flex items-center px-3 py-1 rounded-full text-sm font-medium bg-blue-100 text-blue-800">
                      {resource.category}
                    </span>
                    <div className="text-blue-600 group-hover:scale-110 transition-transform duration-300">
                      {resource.icon}
                    </div>
                  </div>

                  <h3 className="text-xl font-bold mb-3 group-hover:text-blue-600 transition-colors duration-300">
                    <Link href={resource.href} className="hover:underline">
                      {resource.title}
                    </Link>
                  </h3>

                  <p className="text-gray-600 mb-4 line-clamp-3">
                    {resource.excerpt}
                  </p>

                  <div className="flex items-center justify-between text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      <span>Disponible en ligne</span>
                    </div>
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      <span>{resource.destination}</span>
                    </div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button asChild className="bg-blue-600 hover:bg-blue-700">
              <Link href="/services">
                Voir tous les services
                <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </AnimatedSection>

      {/* Carte Grise Benefits and Features Section */}
      <AnimatedSection className="py-32 bg-gradient-to-br from-gray-50 to-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Avantages de notre Service Carte Grise</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Un service carte grise en ligne pensé pour les demandes nationales, avec accompagnement humain et parcours clair
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8 mb-16">
            {[
              {
                icon: BadgeCheck,
                title: "Service Agréé SIV",
                description: "Habilitation officielle n° 279558 pour tous services carte grise",
                color: "from-green-500 to-emerald-600"
              },
              {
                icon: Timer,
                title: "Traitement Express",
                description: "Carte grise traitée en 24-48h maximum, certificat provisoire immédiat",
                color: "from-blue-500 to-cyan-600"
              },
              {
                icon: Euro,
                title: "Prix Transparents",
                description: "Tarifs carte grise clairs, sans frais cachés, devis gratuit",
                color: "from-yellow-500 to-orange-600"
              },
              {
                icon: HeadphonesIcon,
                title: "Accompagnement",
                description: "Support dédié pour toutes vos démarches carte grise",
                color: "from-purple-500 to-indigo-600"
              }
            ].map((benefit, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
                className="text-center"
              >
                <div className={`inline-flex items-center justify-center w-16 h-16 rounded-full bg-gradient-to-r ${benefit.color} mb-6`}>
                  <benefit.icon className="h-8 w-8 text-white" />
                </div>
                <h3 className="text-xl font-bold mb-3">{benefit.title}</h3>
                <p className="text-muted-foreground leading-relaxed">{benefit.description}</p>
              </motion.div>
            ))}
          </div>

          <div className="bg-white rounded-xl p-8 shadow-lg">
            <h3 className="text-2xl font-bold mb-6 text-center">Types de Cartes Grises Traitées</h3>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {[
                { icon: Car, title: "Voitures particulières", desc: "Carte grise voiture, changement propriétaire" },
                { icon: Truck, title: "Véhicules utilitaires", desc: "Carte grise camionnette, fourgon" },
                { icon: FileCheck, title: "Motos et scooters", desc: "Carte grise moto, cyclomoteur" },
                { icon: Building2, title: "Véhicules de collection", desc: "Carte grise collection, véhicule ancien" },
                { icon: Globe, title: "Véhicules importés", desc: "Import UE, hors UE, homologation" },
                { icon: CreditCard, title: "Véhicules neufs", desc: "Première immatriculation, concessionnaire" }
              ].map((type, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.6, delay: index * 0.1 }}
                  viewport={{ once: true }}
                  className="flex items-start space-x-3 p-4 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  <type.icon className="h-6 w-6 text-green-600 mt-1 flex-shrink-0" />
                  <div>
                    <h4 className="font-semibold text-gray-900">{type.title}</h4>
                    <p className="text-sm text-gray-600">{type.desc}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        </div>
      </AnimatedSection>

      {/* FAQ Section */}
      <AnimatedSection className="py-32 bg-muted/30">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Questions fréquentes sur la carte grise</h2>
            <p className="text-xl text-muted-foreground">
              Les réponses essentielles pour vos démarches carte grise partout en France
            </p>
          </div>

          {/* FAQ Schema */}
          <script
            type="application/ld+json"
            dangerouslySetInnerHTML={{
              __html: JSON.stringify({
                "@context": "https://schema.org",
                "@type": "FAQPage",
                "mainEntity": [
                  {
                    "@type": "Question",
                    "name": "Comment faire une carte grise en ligne ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Vous choisissez la démarche adaptée, transmettez vos justificatifs en ligne, puis notre équipe vérifie le dossier avant traitement. Nous vous accompagnons jusqu'à la validation de votre demande."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Quels documents faut-il pour un changement de titulaire ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "En règle générale, il faut l'ancienne carte grise, le certificat de cession, une pièce d'identité, un justificatif de domicile et, selon le cas, le contrôle technique."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Combien de temps prend le traitement d'un dossier ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Le délai dépend du type de demande et de la conformité des pièces. Les dossiers complets sont traités rapidement, avec suivi clair à chaque étape."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Que faire si ma carte grise est perdue ou volée ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Vous devez faire la déclaration adaptée puis demander un duplicata. Nous pouvons vous accompagner pour constituer le dossier et vérifier les pièces nécessaires."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Comment effectuer un changement d'adresse sur une carte grise ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Le changement d'adresse se fait avec un justificatif de domicile récent et les informations du titulaire. Nous traitons cette démarche en ligne partout en France."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Peut-on immatriculer un véhicule importé ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Oui, nous traitons les dossiers de véhicules importés avec accompagnement sur les justificatifs, la conformité et les étapes d'immatriculation."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Qu'est-ce qu'un CPI WW ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Le CPI WW est un certificat provisoire d'immatriculation qui permet de circuler temporairement avec un véhicule importé en attendant l'immatriculation définitive."
                    }
                  },
                  {
                    "@type": "Question",
                    "name": "Le service est-il disponible partout en France ?",
                    "acceptedAnswer": {
                      "@type": "Answer",
                      "text": "Oui, le site traite les demandes de carte grise à l'échelle nationale. Les pages par ville servent à répondre aux recherches locales sans limiter le service à une seule zone."
                    }
                  }
              ]
            })
          }}
          />

          <div className="space-y-4">
            {[
              {
                question: "Comment faire une carte grise en ligne ?",
                answer: "Vous choisissez la démarche adaptée, transmettez vos justificatifs en ligne, puis notre équipe vérifie le dossier avant traitement. Nous vous accompagnons jusqu'à la validation de votre demande."
              },
              {
                question: "Quels documents faut-il pour un changement de titulaire ?",
                answer: "En règle générale, il faut l'ancienne carte grise, le certificat de cession, une pièce d'identité, un justificatif de domicile et, selon le cas, le contrôle technique."
              },
              {
                question: "Combien de temps prend le traitement d'un dossier ?",
                answer: "Le délai dépend du type de demande et de la conformité des pièces. Les dossiers complets sont traités rapidement, avec suivi clair à chaque étape."
              },
              {
                question: "Que faire si ma carte grise est perdue ou volée ?",
                answer: "Vous devez faire la déclaration adaptée puis demander un duplicata. Nous pouvons vous accompagner pour constituer le dossier et vérifier les pièces nécessaires."
              },
              {
                question: "Comment effectuer un changement d'adresse sur une carte grise ?",
                answer: "Le changement d'adresse se fait avec un justificatif de domicile récent et les informations du titulaire. Nous traitons cette démarche en ligne partout en France."
              },
              {
                question: "Peut-on immatriculer un véhicule importé ?",
                answer: "Oui, nous traitons les dossiers de véhicules importés avec accompagnement sur les justificatifs, la conformité et les étapes d'immatriculation."
              },
              {
                question: "Qu'est-ce qu'un CPI WW ?",
                answer: "Le CPI WW est un certificat provisoire d'immatriculation qui permet de circuler temporairement avec un véhicule importé en attendant l'immatriculation définitive."
              },
              {
                question: "Le service est-il disponible partout en France ?",
                answer: "Oui, le site traite les demandes de carte grise à l'échelle nationale. Les pages par ville servent à répondre aux recherches locales sans limiter le service à une seule zone."
              }
            ].map((faq, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <FAQItem question={faq.question} answer={faq.answer} />
              </motion.div>
            ))}
          </div>
        </div>
      </AnimatedSection>

      <AnimatedSection className="py-32 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-blue-700" />
        <div className="absolute inset-0 bg-gradient-to-br from-primary via-primary/95 to-accent/20" />

        <div className="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-primary-foreground">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            viewport={{ once: true }}
          >
            <h2 className="text-4xl lg:text-5xl font-bold mb-6 text-balance">Prêt à lancer votre démarche carte grise ?</h2>
            <p className="text-xl mb-12 text-primary-foreground/80 leading-relaxed max-w-2xl mx-auto">
              Démarrez votre dossier en ligne et faites-vous accompagner rapidement, partout en France
            </p>
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <Button
                asChild
                size="lg"
                variant="secondary"
                className="bg-background text-primary hover:bg-background/90 text-lg px-10 py-6 group"
              >
                <Link href="/carte-grise">
                  Faire ma carte grise
                  <ArrowRight className="ml-3 h-6 w-6 group-hover:translate-x-1 transition-transform" />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="border-primary-foreground/30 text-primary-foreground hover:bg-primary-foreground hover:text-primary bg-transparent backdrop-blur-sm text-lg px-10 py-6"
              >
                <Link href="/contact">Nous contacter</Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </AnimatedSection>

      {/* City Pages Section */}
      <AnimatedSection className="py-32 bg-gradient-to-br from-blue-50 to-indigo-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-20">
            <h2 className="text-4xl lg:text-5xl font-bold mb-6">Nos pages carte grise par ville</h2>
            <p className="text-xl text-muted-foreground max-w-3xl mx-auto leading-relaxed">
              Le service est national. Retrouvez aussi nos pages locales pour les villes où vous souhaitez renforcer votre présence.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                city: "Reims",
                description: "Page locale dédiée à la carte grise à Reims, avec vos services les plus demandés.",
                highlights: ["Carte grise", "Changement de titulaire", "Page locale"],
                href: "/carte-grise-reims"
              },
              {
                city: "Metz",
                description: "Page locale pour vos démarches carte grise à Metz et dans son bassin de recherche.",
                highlights: ["Carte grise", "Duplicata", "Page locale"],
                href: "/carte-grise-metz"
              },
              {
                city: "Nancy",
                description: "Page locale ciblée pour les recherches de carte grise à Nancy.",
                highlights: ["Service en ligne", "Démarches rapides", "Page locale"],
                href: "/carte-grise-nancy"
              },
              {
                city: "Strasbourg",
                description: "Page locale construite pour les demandes de carte grise à Strasbourg.",
                highlights: ["Carte grise", "Véhicule importé", "Page locale"],
                href: "/carte-grise-strasbourg"
              },
              {
                city: "Lille",
                description: "Page locale pour capter les recherches carte grise sur Lille et sa zone.",
                highlights: ["Carte grise", "Changement d'adresse", "Page locale"],
                href: "/carte-grise-lille"
              },
              {
                city: "Lyon",
                description: "Page locale dédiée à la carte grise à Lyon, avec les principales démarches.",
                highlights: ["Carte grise", "Duplicata", "Page locale"],
                href: "/carte-grise-lyon"
              },
              {
                city: "Nantes",
                description: "Page locale pour les recherches carte grise à Nantes et ses environs.",
                highlights: ["Service en ligne", "Véhicule occasion", "Page locale"],
                href: "/carte-grise-nantes"
              },
              {
                city: "Bordeaux",
                description: "Page locale optimisée pour les demandes de carte grise à Bordeaux.",
                highlights: ["Carte grise", "Véhicule importé", "Page locale"],
                href: "/carte-grise-bordeaux"
              }
            ].map((location, index) => (
              <motion.div
                key={index}
                className="bg-white rounded-2xl p-8 shadow-lg hover:shadow-xl transition-all duration-300 border border-blue-100"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                viewport={{ once: true }}
              >
                <div className="mb-6">
                  <h3 className="text-2xl font-bold text-blue-900 mb-3 flex items-center gap-2">
                    <MapPin className="h-6 w-6 text-blue-600" />
                    {location.city}
                  </h3>
                  <p className="text-gray-600 leading-relaxed mb-4">
                    {location.description}
                  </p>
                </div>
                <div className="space-y-2">
                  {location.highlights.map((highlight, idx) => (
                    <div key={idx} className="flex items-center gap-2 text-sm text-blue-700">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      {highlight}
                    </div>
                  ))}
                </div>
                <Button asChild variant="outline" className="mt-6 w-full">
                  <Link href={location.href}>
                    Voir la page {location.city}
                    <ArrowRight className="ml-2 h-4 w-4" />
                  </Link>
                </Button>
              </motion.div>
            ))}
          </div>

          <div className="text-center mt-16">
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-blue-100 max-w-4xl mx-auto">
              <h3 className="text-2xl font-bold text-blue-900 mb-4">Service national, accompagnement local si besoin</h3>
              <p className="text-gray-600 leading-relaxed mb-6">
                Vous ne voyez pas encore votre ville dans cette sélection ? Le service reste disponible partout en France pour la carte grise, les véhicules importés et le CPI WW.
              </p>
              <Link href="/carte-grise">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  Accéder au service national
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </AnimatedSection>

      <footer className="bg-primary text-primary-foreground py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-12">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="bg-accent text-accent-foreground p-3 rounded-xl">
                  <Shield className="h-8 w-8" />
                </div>
                <div>
                  <div className="font-bold text-2xl">Bureau Immatriculation</div>
                  
                </div>
              </div>
              <p className="text-primary-foreground/80 leading-relaxed">
                Service{" "}
                <Button
                  asChild
                  variant="link"
                  className="p-0 h-auto align-baseline text-primary-foreground underline hover:text-primary-foreground"
                >
                  <Link href="/admin/login">professionnel</Link>
                </Button>{" "}
                de carte grise en ligne, véhicules importés et immatriculation temporaire partout en France.
              </p>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Services</h3>
              <ul className="space-y-3 text-primary-foreground/80">
                <li>
                  <Link href="/carte-grise" className="hover:text-primary-foreground transition-colors">
                    Carte grise
                  </Link>
                </li>
                <li>
                  <Link href="/vehicules-importes" className="hover:text-primary-foreground transition-colors">
                    Véhicules importés
                  </Link>
                </li>
                <li>
                  <Link href="/immatriculation-temporaire" className="hover:text-primary-foreground transition-colors">
                    Immatriculation temporaire
                  </Link>
                </li>
                <li>
                  <Link href="/plaques-ww" className="hover:text-primary-foreground transition-colors">
                    Plaques WW
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-primary-foreground transition-colors">
                    Tous les services
                  </Link>
                </li>
                <li>
                  <Link href="/services" className="hover:text-primary-foreground transition-colors">
                    Commander en ligne
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Support</h3>
              <ul className="space-y-3 text-primary-foreground/80">
                <li>
                  <Link href="/guide" className="hover:text-primary-foreground transition-colors">
                    Guide & FAQ
                  </Link>
                </li>
                <li>
                  <Link href="/contact" className="hover:text-primary-foreground transition-colors">
                    Contact
                  </Link>
                </li>
                <li>
                  <Link href="/mentions-legales" className="hover:text-primary-foreground transition-colors">
                    Mentions légales
                  </Link>
                </li>
                <li>
                  <Link href="/rgpd" className="hover:text-primary-foreground transition-colors">
                    RGPD - Protection des données personnelles
                  </Link>
                </li>
              </ul>
            </div>

            <div>
              <h3 className="font-bold text-lg mb-6">Contact</h3>
              <div className="space-y-3 text-primary-foreground/80">
                <div className="flex items-center gap-3">
                  <Phone className="h-5 w-5" />
                  <span>+33 07 56 89 89 50</span>
                </div>
                <div className="flex items-center gap-3">
                  <Mail className="h-5 w-5" />
                  <span>contact@bureau-immatriculation.fr</span>
                </div>
                <div className="flex items-center gap-3">
                  <MapPin className="h-5 w-5" />
                  <span>France entière</span>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-primary-foreground/20 mt-16 pt-8 text-center text-primary-foreground/70">
            <p>&copy; 2025 Bureau Immatriculation. Tous droits réservés.</p>
          </div>
        </div>
      </footer>
    </div>
  )
}
