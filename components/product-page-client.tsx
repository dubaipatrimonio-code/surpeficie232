"use client"

import { AccordionTrigger } from "@/components/ui/accordion"

import type React from "react"
import { useRouter } from "next/navigation"
import { useState, useMemo, useRef, useEffect } from "react"
import { useCart } from "@/lib/cart-context"
import {
  Heart,
  Share2,
  Star,
  Truck,
  Shield,
  RotateCcw,
  Plus,
  Minus,
  ThumbsUp,
  Award,
  Flame,
  Store,
  MessageCircle,
  CheckCircle,
  Play,
  Eye,
  Package,
  BadgeCheck,
  ChevronLeft,
  ChevronRight,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Accordion, AccordionContent, AccordionItem } from "@/components/ui/accordion"
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs"
import { ReviewsPopup } from "@/components/reviews-popup"
import { ResultsPopup } from "@/components/results-popup"

interface Product {
  id: string
  name: string
  price: number
  originalPrice: number
  image: string
  images: string[]
  rating: number
  sold: number
  discount: number
  freeShipping: boolean
  lowStock?: boolean
  description: string
  features: string[]
  colorVariants?: {
    name: string
    image: string
    images: string[]
  }[]
}

interface Review {
  id: string
  userName: string
  rating: number
  date: string
  comment: string
  images?: string[]
  verified: boolean
  purchaseDate?: string
  deliveryDate?: string
  resultPhotos?: {
    before: string
    after: string
    label?: string
  }
}

interface ProductPageClientProps {
  product: Product
  reviews: Review[]
  relatedProducts: Product[]
}

export function ProductPageClient({ product, reviews, relatedProducts }: ProductPageClientProps) {
  const router = useRouter()
  const { addItem } = useCart()

  const [selectedColor, setSelectedColor] = useState(0)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [liked, setLiked] = useState(false)
  const [quantity, setQuantity] = useState(1)
  const [selectedRating, setSelectedRating] = useState<number | null>(null)
  const [touchStart, setTouchStart] = useState(0)
  const [touchEnd, setTouchEnd] = useState(0)
  const [showAllReviews, setShowAllReviews] = useState(false)
  const [isReviewsPopupOpen, setIsReviewsPopupOpen] = useState(false)
  const [selectedReview, setSelectedReview] = useState<Review | null>(null)
  const [currentVideoIndex, setCurrentVideoIndex] = useState(0)
  const [isVideoPlaying, setIsVideoPlaying] = useState(false)
  const [selectedVideoForModal, setSelectedVideoForModal] = useState<number | null>(null)
  const videoRefs = useRef<(HTMLVideoElement | null)[]>([])
  const modalVideoRef = useRef<HTMLVideoElement>(null)

  const [currentResultIndex, setCurrentResultIndex] = useState(0)
  const [selectedResultImage, setSelectedResultImage] = useState<string | null>(null)

  const productVideos = ["https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ssstik.io_%40toledox00_1762642913557-VtSLGuSa4rImyJHsfTSPOFiUwrr7kf.mp4", "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ssstik.io_%40arturnodarii_1762642924761%20%281%29-S9kmqKsKo8iQr1QPZv1N6yNxoBydKY.mp4", "https://hebbkx1anhila5yf.public.blob.vercel-storage.com/ssstik.io_%40lafernandesss_1762642727650-81Uitwpsixvcm3sVYpD3xxIu3aN5qT.mp4"]

  const resultImages = [
    "/results/before-after-1.png",
    "/results/before-after-2.png",
    "/results/before-after-3.png",
    "/results/before-after-4.png",
    "/results/before-after-5.png",
    "/results/before-after-6.png",
    "/results/before-after-7.png",
    "/results/before-after-8.png",
    "/results/before-after-9.png",
    "/results/before-after-10.png",
  ]

  const [viewingCount, setViewingCount] = useState(47)

  useEffect(() => {
    const interval = setInterval(() => {
      setViewingCount((prev) => Math.max(30, Math.min(80, prev + Math.floor(Math.random() * 7) - 3)))
    }, 8000)
    return () => clearInterval(interval)
  }, [])

  const openReviewsPopup = (review: Review) => {
    setSelectedReview(review)
    setIsReviewsPopupOpen(true)
  }

  const closeReviewsPopup = () => {
    setIsReviewsPopupOpen(false)
    setSelectedReview(null)
  }

  const toggleVideoPlay = (index: number) => {
    const video = videoRefs.current[index]
    if (video) {
      if (video.paused) {
        video.play()
        setIsVideoPlaying(true)
      } else {
        video.pause()
        setIsVideoPlaying(false)
      }
    }
  }

  const openVideoModal = (index: number) => {
    setSelectedVideoForModal(index)
    setTimeout(() => {
      if (modalVideoRef.current) {
        modalVideoRef.current.play()
      }
    }, 100)
  }

  const closeVideoModal = () => {
    if (modalVideoRef.current) {
      modalVideoRef.current.pause()
    }
    setSelectedVideoForModal(null)
  }

  const currentImages = product.colorVariants ? product.colorVariants[selectedColor].images : product.images

  const nextImage = () => {
    setCurrentImageIndex((prev) => (prev + 1) % currentImages.length)
  }

  const prevImage = () => {
    setCurrentImageIndex((prev) => (prev - 1 + currentImages.length) % currentImages.length)
  }

  const handleTouchStart = (e: React.TouchEvent) => {
    setTouchStart(e.targetTouches[0].clientX)
  }

  const handleTouchMove = (e: React.TouchEvent) => {
    setTouchEnd(e.targetTouches[0].clientX)
  }

  const handleTouchEnd = () => {
    if (touchStart - touchEnd > 75) {
      nextImage()
    }
    if (touchStart - touchEnd < -75) {
      prevImage()
    }
  }

  const handleBuyNow = () => {
    const selectedColorName = product.colorVariants ? product.colorVariants[selectedColor].name : "Padrão"

    addItem({
      id: product.id,
      name: product.name,
      price: product.price,
      quantity: quantity,
      image: currentImages[0],
      color: selectedColorName,
    })

    router.push("/checkout")
  }

  const filteredReviews = selectedRating ? reviews.filter((review) => review.rating === selectedRating) : reviews

  const displayedReviews = showAllReviews ? filteredReviews : filteredReviews.slice(0, 3)

  const deliveryDates = useMemo(() => {
    const today = new Date()
    const deliveryDate = new Date(today)
    deliveryDate.setDate(today.getDate() + 4)

    const weekdays = [
      "Domingo",
      "Segunda-feira",
      "Terça-feira",
      "Quarta-feira",
      "Quinta-feira",
      "Sexta-feira",
      "Sábado",
    ]
    const dayName = weekdays[deliveryDate.getDay()]
    const formattedDate = deliveryDate.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" })

    return {
      date: formattedDate,
      dayName: dayName,
    }
  }, [])

  return (
    <div className="min-h-screen bg-background pb-24">
      <div className="fixed bottom-24 left-4 z-40 flex flex-col gap-2">
        <div className="flex items-center gap-1.5 bg-gradient-to-r from-rose-500 via-pink-500 to-rose-400 text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg animate-blink-slow">
          <Flame className="w-3.5 h-3.5" />
          <span>Em Alta</span>
        </div>
        <div className="flex items-center gap-1.5 bg-gradient-to-r from-cyan-500 to-blue-400 text-white px-3 py-1.5 rounded-full text-xs font-semibold shadow-lg animate-blink-slow">
          <Eye className="w-3.5 h-3.5" />
          <span>{viewingCount} visualizando</span>
        </div>
      </div>

      <div className="w-full max-w-7xl mx-auto px-4 sm:px-4 py-3 sm:py-6 overflow-hidden">
        <div className="grid md:grid-cols-2 gap-3 sm:gap-6 md:gap-8 mb-6 sm:mb-12">
          <div className="space-y-2 sm:space-y-4 w-full max-w-full overflow-hidden">
            <div
              className="relative w-full bg-white rounded-xl sm:rounded-2xl overflow-hidden"
              onTouchStart={handleTouchStart}
              onTouchMove={handleTouchMove}
              onTouchEnd={handleTouchEnd}
            >
              <div className="aspect-square flex items-center justify-center w-full">
                <img
                  src={currentImages[currentImageIndex] || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-full object-contain p-2 sm:p-4 md:p-6 lg:p-8"
                />
              </div>

              {currentImages.length > 1 && (
                <>
                  <button
                    onClick={prevImage}
                    className="absolute left-1 sm:left-2 md:left-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg z-10"
                    aria-label="Imagem anterior"
                  >
                    <ChevronLeft className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                  <button
                    onClick={nextImage}
                    className="absolute right-1 sm:right-2 md:right-4 top-1/2 -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white transition-colors shadow-lg z-10"
                    aria-label="Próxima imagem"
                  >
                    <ChevronRight className="w-4 h-4 sm:w-5 sm:h-5" />
                  </button>
                </>
              )}

              <div className="absolute bottom-3 sm:bottom-4 left-1/2 -translate-x-1/2 flex gap-1.5 sm:gap-2">
                {currentImages.map((_, index) => (
                  <button
                    key={index}
                    onClick={() => setCurrentImageIndex(index)}
                    className={`w-1.5 h-1.5 sm:w-2 sm:h-2 rounded-full transition-all ${
                      index === currentImageIndex ? "bg-foreground w-4 sm:w-6" : "bg-foreground/30"
                    }`}
                    aria-label={`Ir para imagem ${index + 1}`}
                  />
                ))}
              </div>
            </div>

            {currentImages.length > 1 && (
              <div className="-mx-1 px-1 overflow-x-auto">
                <div className="flex gap-2 pb-2">
                  {currentImages.map((image, index) => (
                    <button
                      key={index}
                      onClick={() => setCurrentImageIndex(index)}
                      className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-colors bg-white ${
                        index === currentImageIndex ? "border-foreground" : "border-transparent"
                      }`}
                    >
                      <div className="w-full h-full flex items-center justify-center p-1 sm:p-1.5">
                        <img
                          src={image || "/placeholder.svg"}
                          alt={`${product.name} ${index + 1}`}
                          className="max-w-full max-h-full object-contain"
                        />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Removed video carousel section from here */}
          </div>

          <div className="space-y-3 sm:space-y-6 w-full max-w-full overflow-hidden">
            <div>
              <h1 className="text-[22px] leading-tight sm:text-2xl md:text-3xl font-bold mb-2 sm:mb-2">
                {product.name}
              </h1>

              <div className="flex items-center gap-3 sm:gap-4 mb-3 flex-wrap">
                <div className="flex items-center gap-1.5">
                  <Star className="w-5 h-5 sm:w-5 sm:h-5 fill-yellow-400 text-yellow-400" />
                  <span className="font-bold text-base sm:text-base">{product.rating.toFixed(1)}</span>
                  <span className="text-sm text-muted-foreground">(1.232 avaliações)</span>
                </div>
              </div>

              <div className="flex items-center gap-3 mb-3 flex-wrap">
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <Package className="w-4 h-4 text-rose-500" />
                  <span className="font-semibold text-foreground">{product.sold.toLocaleString()}</span>
                  <span>vendidos</span>
                </div>
                <div className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-50 border border-rose-200 rounded-full">
                  <BadgeCheck className="w-4 h-4 text-rose-600" />
                  <span className="text-xs font-semibold text-rose-700">Produto Original</span>
                </div>
              </div>

              <div className="flex items-baseline gap-2 sm:gap-3 mb-3 flex-wrap">
                <span className="text-[32px] leading-none sm:text-3xl md:text-4xl font-bold text-red-500">
                  R$ {product.price.toFixed(2)}
                </span>
                <span className="text-base sm:text-xl text-muted-foreground line-through">
                  R$ {product.originalPrice.toFixed(2)}
                </span>
                <span className="px-2.5 py-1 bg-red-500 text-white text-sm sm:text-sm font-bold rounded-md">
                  {product.discount}% OFF
                </span>
              </div>

              <div className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-100 rounded-lg p-3 mb-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="w-5 h-5 text-rose-600" />
                    <div>
                      <p className="text-sm font-semibold text-gray-900">Frete grátis</p>
                      <p className="text-xs text-gray-600">Chegará em 4 dias</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-bold text-gray-900">{deliveryDates.date}</p>
                    <p className="text-xs text-gray-600">{deliveryDates.dayName}</p>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 mb-3">
                <div className="bg-white border border-rose-100 rounded-lg p-2 flex flex-col items-center justify-center text-center">
                  <Shield className="w-5 h-5 text-rose-600 mb-1" />
                  <span className="text-[10px] font-medium leading-tight">Compra Segura</span>
                </div>
                <div className="bg-white border border-rose-100 rounded-lg p-2 flex flex-col items-center justify-center text-center">
                  <RotateCcw className="w-5 h-5 text-rose-600 mb-1" />
                  <span className="text-[10px] font-medium leading-tight">7 dias devolução</span>
                </div>
                <div className="bg-white border border-rose-100 rounded-lg p-2 flex flex-col items-center justify-center text-center">
                  <BadgeCheck className="w-5 h-5 text-rose-600 mb-1" />
                  <span className="text-[10px] font-medium leading-tight">Garantia 30 dias</span>
                </div>
              </div>

              {product.lowStock && (
                <div className="bg-gradient-to-r from-red-50 to-orange-50 border border-red-200 rounded-lg p-3 mb-3">
                  <div className="flex items-center gap-2">
                    <Package className="w-4 h-4 text-red-600 flex-shrink-0" />
                    <div>
                      <p className="text-red-600 font-semibold text-sm">Últimas unidades!</p>
                      <p className="text-xs text-red-500">Restam apenas 8 em estoque</p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {product.colorVariants && (
              <div className="w-full max-w-full overflow-hidden">
                <h3 className="font-semibold mb-2 text-sm">Cor: {product.colorVariants[selectedColor].name}</h3>
                <div className="-mx-1 px-1 overflow-x-auto">
                  <div className="flex gap-2 pb-2">
                    {product.colorVariants.map((variant, index) => (
                      <button
                        key={index}
                        onClick={() => {
                          setSelectedColor(index)
                          setCurrentImageIndex(0)
                        }}
                        className={`flex-shrink-0 w-16 h-16 sm:w-20 sm:h-20 rounded-lg overflow-hidden border-2 transition-colors bg-white ${
                          index === selectedColor ? "border-foreground" : "border-border"
                        }`}
                      >
                        <div className="w-full h-full flex items-center justify-center p-1.5 sm:p-2">
                          <img
                            src={variant.image || "/placeholder.svg"}
                            alt={variant.name}
                            className="max-w-full max-h-full object-contain"
                          />
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            )}

            <div>
              <h3 className="font-semibold mb-2 text-sm">Quantidade</h3>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setQuantity(Math.max(1, quantity - 1))}
                  className="w-10 h-10 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center hover:bg-accent transition-colors"
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="w-12 text-center font-bold text-base">{quantity}</span>
                <button
                  onClick={() => setQuantity(quantity + 1)}
                  className="w-10 h-10 sm:w-10 sm:h-10 rounded-lg border border-border flex items-center justify-center hover:bg-accent transition-colors"
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setLiked(!liked)}
                className="h-11 sm:h-12 rounded-lg border border-border flex items-center justify-center gap-2 hover:bg-accent transition-colors"
                aria-label="Favoritar"
              >
                <Heart className={`w-4 h-4 ${liked ? "fill-red-500 text-red-500" : ""}`} />
                <span className="text-sm font-medium">Favoritar</span>
              </button>
              <button
                className="h-11 sm:h-12 rounded-lg border border-border flex items-center justify-center gap-2 hover:bg-accent transition-colors"
                aria-label="Compartilhar"
              >
                <Share2 className="w-4 h-4" />
                <span className="text-sm font-medium">Compartilhar</span>
              </button>
            </div>
          </div>
        </div>

        <div className="mb-8 sm:mb-12">
          <Tabs defaultValue="description" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-4">
              <TabsTrigger value="description" className="text-sm">
                Descrição
              </TabsTrigger>
              <TabsTrigger value="instructions" className="text-sm">
                Modo de Uso
              </TabsTrigger>
            </TabsList>

            <TabsContent value="description" className="space-y-3">
              <p className="text-sm text-muted-foreground leading-relaxed">{product.description}</p>
            </TabsContent>

            <TabsContent value="instructions" className="space-y-3">
              <h3 className="font-semibold text-base">Instruções de Uso:</h3>
              <ul className="space-y-2">
                {product.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2.5">
                    <div className="w-1.5 h-1.5 rounded-full bg-teal-600 mt-2 flex-shrink-0" />
                    <span className="text-sm text-muted-foreground leading-relaxed">{feature}</span>
                  </li>
                ))}
              </ul>
            </TabsContent>
          </Tabs>
        </div>

        <div className="mb-8 sm:mb-12">
          <h2 className="text-lg sm:text-xl font-bold mb-3 flex items-center gap-2">
            <Award className="w-5 h-5 text-rose-600" />
            Resultados de 28 dias
          </h2>
          <div className="-mx-1 px-1 overflow-x-auto">
            <div className="flex gap-3 pb-2">
              {resultImages.map((imageSrc, index) => (
                <button
                  key={index}
                  onClick={() => setSelectedResultImage(imageSrc)}
                  className="relative flex-shrink-0 w-48 h-64 sm:w-56 sm:h-72 rounded-xl overflow-hidden bg-white shadow-lg border border-border cursor-pointer hover:scale-105 transition-transform"
                >
                  <img
                    src={imageSrc || "/placeholder.svg"}
                    alt={`Resultado ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-3">
                    <p className="text-white text-xs font-semibold">Transformação real</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8 sm:mb-12">
          <h2 className="text-lg sm:text-xl font-bold mb-3 flex items-center gap-2">
            <Play className="w-5 h-5 text-rose-600" />
            Vídeos de Uso
          </h2>
          <div className="-mx-1 px-1 overflow-x-auto">
            <div className="flex gap-3 pb-2">
              {productVideos.map((videoSrc, index) => (
                <button
                  key={index}
                  onClick={() => openVideoModal(index)}
                  className="relative flex-shrink-0 w-32 h-44 sm:w-36 sm:h-48 rounded-xl overflow-hidden bg-black group shadow-lg"
                >
                  <video
                    ref={(el) => {
                      videoRefs.current[index] = el
                    }}
                    src={videoSrc}
                    className="w-full h-full object-cover"
                    muted
                    playsInline
                    loop
                  />
                  <div className="absolute inset-0 bg-black/30 group-hover:bg-black/20 transition-colors flex items-center justify-center">
                    <div className="w-12 h-12 bg-white/95 rounded-full flex items-center justify-center shadow-lg">
                      <Play className="w-6 h-6 text-rose-600 ml-0.5" />
                    </div>
                  </div>
                  <div className="absolute bottom-2 right-2 bg-black/80 text-white text-xs px-2 py-1 rounded-md font-medium">
                    0:{15 + index * 5}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="mb-8 sm:mb-12">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl sm:text-2xl font-bold">Avaliações</h2>
          </div>

          <div className="space-y-5">
            {displayedReviews.map((review) => (
              <div key={review.id} className="border-b pb-5 last:border-0">
                <div className="mb-2.5">
                  <div className="mb-1.5">
                    <span className="font-semibold text-sm">{review.userName}</span>
                  </div>

                  <div className="flex items-center gap-1 mb-1.5">
                    {[...Array(5)].map((_, i) => (
                      <Star
                        key={i}
                        className={`w-3.5 h-3.5 ${i < review.rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"}`}
                      />
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
                    {review.verified && (
                      <span className="flex items-center gap-1 text-xs text-teal-600 bg-teal-50 px-2 py-0.5 rounded-full">
                        <ThumbsUp className="w-3 h-3" />
                        Compra verificada
                      </span>
                    )}
                    {review.purchaseDate && <span className="whitespace-nowrap">Compra: 04 de nov</span>}
                    {review.deliveryDate && review.purchaseDate && <span>•</span>}
                    {review.deliveryDate && <span className="whitespace-nowrap">Entrega: 07 de nov</span>}
                  </div>
                </div>

                <p className="text-sm text-muted-foreground mb-2.5 leading-relaxed">{review.comment}</p>

                {review.images && review.images.length > 0 && (
                  <div className="flex gap-2 mb-2.5 overflow-x-auto pb-2">
                    {review.images.map((image, index) => (
                      <button
                        key={index}
                        onClick={() => openReviewsPopup(review)}
                        className="flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden hover:opacity-80 transition-opacity"
                      >
                        <img
                          src={image || "/placeholder.svg"}
                          alt={`Review ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </button>
                    ))}
                  </div>
                )}

                {review.resultPhotos && (
                  <button
                    onClick={() => openReviewsPopup(review)}
                    className="flex items-center gap-1.5 text-xs text-teal-600 hover:text-teal-700 font-medium"
                  >
                    <Award className="w-3.5 h-3.5" />
                    Ver fotos de resultado
                  </button>
                )}
              </div>
            ))}
          </div>

          {filteredReviews.length > 3 && (
            <div className="text-center mt-5">
              <Button variant="outline" onClick={() => setShowAllReviews(!showAllReviews)} className="min-w-[200px]">
                {showAllReviews ? "Ver menos" : "Ver mais avaliações"}
              </Button>
            </div>
          )}
        </div>

        <div className="mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
            <MessageCircle className="w-5 h-5 sm:w-6 sm:h-6 text-rose-600" />
            Perguntas ao Vendedor
          </h2>
          <div className="space-y-2">
            {[
              {
                question: "O produto é realmente de aço inoxidável?",
                answer: "Sim! Nosso Gua Sha é feito de aço inoxidável 100% puro e hipoalergênico.",
                date: "Há 1 dia",
              },
              {
                question: "Quanto tempo para ver resultados?",
                answer:
                  "A maioria dos clientes relata redução de inchaço nos primeiros usos. Para definição facial, recomendamos uso diário por 3-4 semanas.",
                date: "Há 2 dias",
              },
              {
                question: "Pode usar com produtos de skincare?",
                answer:
                  "Sim! Recomendamos usar com sérum ou óleo facial. O Gua Sha ajuda na absorção e potencializa os resultados.",
                date: "Há 3 dias",
              },
            ].map((qa, index) => (
              <div
                key={index}
                className="border border-border rounded-lg p-3 bg-white hover:bg-rose-50/30 transition-colors"
              >
                <div className="flex items-start gap-2 mb-2">
                  <MessageCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-sm mb-0.5">{qa.question}</p>
                    <p className="text-xs text-muted-foreground">{qa.date}</p>
                  </div>
                </div>
                <div className="pl-6">
                  <div className="flex items-start gap-2">
                    <Store className="w-3.5 h-3.5 text-rose-600 mt-0.5 flex-shrink-0" />
                    <div>
                      <span className="font-semibold text-xs text-rose-700">Parapele</span>
                      <p className="text-sm text-muted-foreground mt-1">{qa.answer}</p>
                    </div>
                  </div>
                </div>
              </div>
            ))}

            <Accordion type="single" collapsible>
              <AccordionItem value="more-questions" className="border-0">
                <AccordionTrigger className="hover:no-underline py-2 text-sm font-medium text-teal-600 hover:text-teal-700">
                  Ver mais perguntas (3)
                </AccordionTrigger>
                <AccordionContent className="space-y-2 pt-2">
                  {[
                    {
                      question: "Como fazer a limpeza do produto?",
                      answer:
                        "Lave com água e sabão neutro após cada uso. Por ser de aço inoxidável, pode higienizar com álcool 70%.",
                      date: "Há 5 dias",
                    },
                    {
                      question: "Qual a diferença entre o Gua Sha de aço e o de pedra?",
                      answer:
                        "O de aço inoxidável é mais higiênico, durável e oferece efeito refrescante natural. Não mancha e é mais fácil de limpar.",
                      date: "Há 1 semana",
                    },
                    {
                      question: "Vem com manual de instruções?",
                      answer:
                        "Sim! Cada produto vem com guia completo mostrando técnicas de massagem e dicas para melhores resultados.",
                      date: "Há 1 semana",
                    },
                  ].map((qa, index) => (
                    <div key={index} className="border border-border rounded-lg p-3 bg-white">
                      <div className="flex items-start gap-2 mb-2">
                        <MessageCircle className="w-4 h-4 text-muted-foreground mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <p className="font-medium text-sm mb-0.5">{qa.question}</p>
                          <p className="text-xs text-muted-foreground">{qa.date}</p>
                        </div>
                      </div>
                      <div className="pl-6">
                        <div className="flex items-start gap-2">
                          <Store className="w-3.5 h-3.5 text-teal-600 mt-0.5 flex-shrink-0" />
                          <div>
                            <span className="font-semibold text-xs text-teal-700">Parapele</span>
                            <p className="text-sm text-muted-foreground mt-1">{qa.answer}</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>
        </div>

        <div className="mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-4">Perguntas Frequentes</h2>
          <Accordion type="single" collapsible className="space-y-2">
            <AccordionItem value="item-1" className="border rounded-lg px-3">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="font-semibold text-left text-sm">Como funciona a entrega?</span>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-3">
                Enviamos seus pedidos em até 24h após a confirmação do pagamento. O prazo de entrega é de 4 a 8 dias
                úteis para todo o Brasil. Você receberá o código de rastreamento por e-mail para acompanhar seu pedido.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-2" className="border rounded-lg px-3">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="font-semibold text-left text-sm">Posso trocar ou devolver?</span>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-3">
                Sim! Você tem 7 dias corridos a partir do recebimento para solicitar troca ou devolução. O produto deve
                estar em perfeito estado, com embalagem original e sem sinais de uso. Entre em contato conosco e faremos
                todo o processo de forma simples.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-3" className="border rounded-lg px-3">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="font-semibold text-left text-sm">O produto é original?</span>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-3">
                Sim, trabalhamos apenas com produtos 100% originais e de alta qualidade. Todos os nossos itens passam
                por rigoroso controle de qualidade antes do envio. Garantimos a autenticidade de todos os produtos
                vendidos em nossa loja.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-4" className="border rounded-lg px-3">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="font-semibold text-left text-sm">Qual a garantia do produto?</span>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-3">
                Todos os nossos produtos possuem garantia de 30 dias contra defeitos de fabricação. Caso identifique
                algum problema, entre em contato conosco e providenciaremos a troca ou reembolso integral.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-5" className="border rounded-lg px-3">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="font-semibold text-left text-sm">Como usar o produto corretamente?</span>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-3">
                Cada produto vem com manual de instruções detalhado. Recomendamos uso diário para melhores resultados.
                Em caso de dúvidas, nossa equipe está disponível para orientações sobre a melhor forma de usar.
              </AccordionContent>
            </AccordionItem>

            <AccordionItem value="item-6" className="border rounded-lg px-3">
              <AccordionTrigger className="hover:no-underline py-3">
                <span className="font-semibold text-left text-sm">Vocês emitem nota fiscal?</span>
              </AccordionTrigger>
              <AccordionContent className="text-sm text-muted-foreground pb-3">
                Sim, emitimos nota fiscal eletrônica para todas as compras. A nota será enviada para o seu e-mail junto
                com a confirmação do pedido.
              </AccordionContent>
            </AccordionItem>
          </Accordion>
        </div>

        <div className="mb-8 sm:mb-12 bg-gradient-to-br from-rose-50 via-pink-50 to-rose-50 rounded-2xl p-4 sm:p-6 border border-rose-100">
          <div className="flex items-start gap-3 mb-4">
            <div className="w-12 h-12 bg-white rounded-full flex items-center justify-center shadow-md flex-shrink-0 border-2 border-rose-200">
              <Store className="w-6 h-6 text-rose-600" />
            </div>
            <div className="flex-1 min-w-0">
              <h3 className="text-base font-bold mb-0.5">Parapele Shop</h3>
              <p className="text-xs text-muted-foreground mb-2">Vendedor verificado</p>
              <div className="flex items-center gap-1.5 mb-0.5">
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <Star className="w-3.5 h-3.5 fill-yellow-400 text-yellow-400" />
                <span className="text-sm font-semibold ml-0.5">5.0</span>
                <span className="text-xs text-muted-foreground ml-0.5">(2.847)</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            <div className="bg-white rounded-lg p-3 border border-rose-100">
              <div className="flex items-center gap-1.5 mb-0.5">
                <MessageCircle className="w-4 h-4 text-rose-600" />
                <span className="font-semibold text-xs">Tempo de resposta</span>
              </div>
              <p className="text-xl font-bold text-rose-600">2h</p>
              <p className="text-xs text-muted-foreground">Responde em até 2 horas</p>
            </div>

            <div className="bg-white rounded-lg p-3 border border-rose-100">
              <div className="flex items-center gap-1.5 mb-0.5">
                <Truck className="w-4 h-4 text-rose-600" />
                <span className="font-semibold text-xs">Taxa de entrega</span>
              </div>
              <p className="text-xl font-bold text-rose-600">98%</p>
              <p className="text-xs text-muted-foreground">Entregas no prazo</p>
            </div>

            <div className="bg-white rounded-lg p-3 border border-rose-100">
              <div className="flex items-center gap-1.5 mb-0.5">
                <CheckCircle className="w-4 h-4 text-rose-600" />
                <span className="font-semibold text-xs">Ativo desde</span>
              </div>
              <p className="text-xl font-bold text-rose-600">2020</p>
              <p className="text-xs text-muted-foreground">5 anos de experiência</p>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-teal-200">
            <p className="text-xs text-muted-foreground leading-relaxed">
              Loja especializada em produtos de beleza e cuidados com a pele. Trabalhamos com as melhores marcas e
              garantimos produtos originais com entrega rápida e segura.
            </p>
          </div>
        </div>

        <div className="mb-8 sm:mb-12">
          <h2 className="text-xl sm:text-2xl font-bold mb-4 flex items-center gap-2">
            <Truck className="w-5 h-5 sm:w-6 sm:h-6 text-rose-600" />
            Compra e Entrega
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="bg-gradient-to-br from-rose-50 to-pink-50 border border-rose-100 rounded-lg p-4">
              <p className="font-semibold text-sm mb-3">Novembro (Este mês)</p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Compras</span>
                  <span className="font-bold text-lg text-rose-600">1.847</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Entregas com sucesso</span>
                  <span className="font-bold text-lg text-rose-600">98.7%</span>
                </div>
              </div>
            </div>

            <div className="bg-gradient-to-br from-gray-50 to-gray-50 border border-gray-200 rounded-lg p-4">
              <p className="font-semibold text-sm mb-3">Outubro (Mês anterior)</p>
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Compras</span>
                  <span className="font-bold text-lg text-gray-700">1.632</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-sm text-muted-foreground">Entregas com sucesso</span>
                  <span className="font-bold text-lg text-gray-700">98.9%</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {relatedProducts.length > 0 && (
          <div>
            <h2 className="text-xl sm:text-2xl font-bold mb-4">Produtos Relacionados</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {relatedProducts.map((relatedProduct) => (
                <a key={relatedProduct.id} href={`/produto/${relatedProduct.id}`} className="group">
                  <div className="aspect-square bg-white rounded-xl overflow-hidden mb-2">
                    <img
                      src={relatedProduct.image || "/placeholder.svg"}
                      alt={relatedProduct.name}
                      className="w-full h-full object-contain p-3 group-hover:scale-105 transition-transform"
                    />
                  </div>
                  <h3 className="font-medium text-xs sm:text-sm mb-1.5 line-clamp-2">{relatedProduct.name}</h3>
                  <div className="flex items-baseline gap-1.5">
                    <span className="font-bold text-sm text-red-500">R$ {relatedProduct.price.toFixed(2)}</span>
                    <span className="text-xs text-muted-foreground line-through">
                      R$ {relatedProduct.originalPrice.toFixed(2)}
                    </span>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="fixed bottom-0 left-0 right-0 bg-white border-t border-border shadow-2xl z-50">
        <div className="max-w-7xl mx-auto px-4 py-3">
          <div className="flex items-center justify-between max-w-xl mx-auto gap-4">
            <div className="flex flex-col items-start min-w-0">
              <p className="text-xs text-muted-foreground mb-0">Total</p>
              <p className="text-2xl sm:text-3xl font-bold text-red-500 whitespace-nowrap">
                R$ {product.price * quantity.toFixed(2)}
              </p>
            </div>
            <Button
              onClick={handleBuyNow}
              size="lg"
              className="h-12 sm:h-14 px-10 sm:px-16 text-base sm:text-lg font-bold shadow-lg hover:shadow-xl transition-shadow flex-shrink-0"
            >
              Comprar
            </Button>
          </div>
        </div>
      </div>

      {selectedVideoForModal !== null && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4" onClick={closeVideoModal}>
          <button
            onClick={closeVideoModal}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white"
          >
            ✕
          </button>
          <div
            className="w-full max-w-md aspect-[9/16] bg-black rounded-lg overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <video
              ref={modalVideoRef}
              src={productVideos[selectedVideoForModal]}
              className="w-full h-full object-contain"
              controls
              autoPlay
              playsInline
              loop
            />
          </div>
        </div>
      )}

      {selectedResultImage && (
        <div
          className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedResultImage(null)}
        >
          <button
            onClick={() => setSelectedResultImage(null)}
            className="absolute top-4 right-4 w-10 h-10 bg-white/10 hover:bg-white/20 rounded-full flex items-center justify-center text-white text-xl font-bold z-10"
          >
            ✕
          </button>
          <div className="relative w-full max-w-4xl max-h-[90vh]" onClick={(e) => e.stopPropagation()}>
            <img
              src={selectedResultImage || "/placeholder.svg"}
              alt="Resultado ampliado"
              className="w-full h-full object-contain rounded-lg"
            />
          </div>
        </div>
      )}

      <ReviewsPopup
        isOpen={isReviewsPopupOpen}
        onClose={closeReviewsPopup}
        review={selectedReview}
        productName={product.name}
      />
      <ResultsPopup productId={product.id} />
    </div>
  )
}
