"use client"

import { Button } from "@/components/ui/button"
import { Users, Star, Truck, Sparkles, Shield } from "lucide-react"
import { useState } from "react"
import ReviewsPopup from "@/components/reviews-popup"
import ResultsPopup from "@/components/results-popup"

export default function Hero() {
  const [isReviewsOpen, setIsReviewsOpen] = useState(false)
  const [isResultsOpen, setIsResultsOpen] = useState(false)

  const openResultsPopup = () => {
    setIsResultsOpen(true)
  }

  const openReviewsPopup = () => {
    setIsReviewsOpen(true)
  }

  const getDeliveryDateRange = () => {
    const today = new Date()
    const minDate = new Date(today)
    minDate.setDate(today.getDate() + 4)
    const maxDate = new Date(today)
    maxDate.setDate(today.getDate() + 8)

    const formatDate = (date: Date) => {
      return date.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })
    }

    return `${formatDate(minDate)} - ${formatDate(maxDate)}`
  }

  return (
    <>
      <section className="relative px-4 sm:px-6 py-20 sm:py-24 md:py-28 lg:py-32 pb-16 sm:pb-20 md:pb-24 overflow-hidden bg-gradient-to-b from-background via-background to-muted/20">
        <div className="absolute top-32 left-10 w-24 h-24 rounded-full bg-[var(--tiktok-cyan)] opacity-8 blur-3xl animate-float-subtle" />
        <div
          className="absolute bottom-32 right-10 w-32 h-32 rounded-full bg-[var(--tiktok-pink)] opacity-8 blur-3xl animate-float-subtle"
          style={{ animationDelay: "1.5s" }}
        />

        <div className="relative max-w-5xl mx-auto text-center space-y-8 sm:space-y-10 md:space-y-12">
          <div className="inline-flex items-center gap-2 px-4 py-2 bg-white rounded-full border border-border shadow-sm animate-glow-accent">
            <Sparkles className="w-4 h-4 text-[var(--tiktok-cyan)]" />
            <p className="text-xs sm:text-sm font-bold text-foreground tracking-wide">GLOW UP GARANTIDO </p>
            <Shield className="w-4 h-4 text-[var(--tiktok-pink)]" />
          </div>

          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-black text-foreground leading-[1.1] tracking-tight px-2 sm:px-4">
            Pele <span className="tiktok-text-gradient">firme</span>.<br />
            Sem marcas.
            <br />
            Textura <span className="tiktok-text-gradient">flawless</span>.
          </h1>

          <p className="text-lg sm:text-xl md:text-2xl text-muted-foreground max-w-2xl mx-auto px-2 sm:px-4 leading-relaxed font-medium">
            Skincare de alta performance com ativos cientificamente comprovados.{" "}
            <span className="font-bold text-foreground">Resultados reais em 28 dias.</span>
          </p>

          <div className="flex flex-row flex-wrap justify-center items-center gap-3 sm:gap-6 md:gap-8 lg:gap-12 py-4 sm:py-6 md:py-8 px-3 sm:px-6 md:px-10 lg:px-12 bg-white rounded-2xl sm:rounded-3xl mx-auto w-full max-w-[95vw] sm:max-w-fit border border-border shadow-xl">
            <div className="flex flex-col items-center gap-1.5 min-w-[70px] sm:min-w-[80px] md:min-w-[100px]">
              <Users className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-[var(--tiktok-cyan)] mb-1" />
              <span className="font-black text-foreground text-base sm:text-lg md:text-xl lg:text-2xl">50K+</span>
              <span className="text-muted-foreground text-[10px] sm:text-xs md:text-sm font-medium">Clientes</span>
            </div>
            <div className="w-px h-12 sm:h-14 md:h-16 bg-border" />
            <div className="flex flex-col items-center gap-1.5 min-w-[70px] sm:min-w-[80px] md:min-w-[100px]">
              <Star className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-[var(--tiktok-pink)] fill-[var(--tiktok-pink)] mb-1" />
              <span className="font-black text-foreground text-base sm:text-lg md:text-xl lg:text-2xl">4.8/5.0</span>
              <span className="text-muted-foreground text-[10px] sm:text-xs md:text-sm font-medium">Avaliação</span>
            </div>
            <div className="w-px h-12 sm:h-14 md:h-16 bg-border" />
            <div className="flex flex-col items-center gap-1.5 min-w-[70px] sm:min-w-[80px] md:min-w-[100px]">
              <Truck className="w-5 h-5 sm:w-6 sm:h-6 md:w-7 md:h-7 text-[var(--tiktok-cyan)] mb-1" />
              <span className="font-black text-foreground text-xs sm:text-sm md:text-base whitespace-nowrap">
                Frete Grátis
              </span>
              <span className="text-muted-foreground text-[10px] sm:text-xs md:text-sm whitespace-nowrap font-medium">
                {getDeliveryDateRange()}
              </span>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-center gap-4 pt-8 sm:pt-10 px-4">
            <Button
              onClick={openResultsPopup}
              className="tiktok-gradient text-white hover:opacity-90 px-10 sm:px-12 py-6 sm:py-7 rounded-full font-bold text-base sm:text-lg shadow-lg hover:shadow-xl transition-all duration-300 w-full sm:w-auto"
            >
              Ver resultados reais
            </Button>
            <Button
              onClick={openReviewsPopup}
              variant="outline"
              className="bg-white hover:bg-muted/50 text-foreground px-10 sm:px-12 py-6 sm:py-7 rounded-full border-2 border-border font-bold text-base sm:text-lg w-full sm:w-auto shadow-md hover:shadow-lg transition-all duration-300"
            >
              Ler avaliações
            </Button>
          </div>

          <div className="flex flex-wrap justify-center items-center gap-6 pt-8 text-sm text-muted-foreground">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-[var(--tiktok-cyan)]" />
              <span className="font-medium">Compra 100% segura</span>
            </div>
            <div className="flex items-center gap-2">
              <Truck className="w-4 h-4 text-[var(--tiktok-cyan)]" />
              <span className="font-medium">Entrega rápida</span>
            </div>
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 text-[var(--tiktok-pink)] fill-[var(--tiktok-pink)]" />
              <span className="font-medium">Garantia de satisfação</span>
            </div>
          </div>
        </div>
      </section>

      <ReviewsPopup isOpen={isReviewsOpen} onClose={() => setIsReviewsOpen(false)} />
      <ResultsPopup isOpen={isResultsOpen} onClose={() => setIsResultsOpen(false)} />
    </>
  )
}
