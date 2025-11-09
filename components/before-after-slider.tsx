"use client"
import Image from "next/image"
import { useState } from "react"

interface BeforeAfterSliderProps {
  images: string[]
  alt: string
}

export function BeforeAfterSlider({ images, alt }: BeforeAfterSliderProps) {
  const [currentIndex, setCurrentIndex] = useState(0)

  const validImages = images.filter((img) => img)

  if (validImages.length === 0) return null

  const current = validImages[currentIndex]

  const goNext = () => {
    setCurrentIndex((prev) => (prev + 1) % validImages.length)
  }

  const goPrev = () => {
    setCurrentIndex((prev) => (prev - 1 + validImages.length) % validImages.length)
  }

  return (
    <div className="w-full space-y-4">
      <div className="relative w-full rounded-lg overflow-hidden bg-gray-100 shadow-lg max-w-md mx-auto">
        <div className="relative w-full aspect-square">
          <Image
            src={current || "/placeholder.svg"}
            alt={`${alt} - Resultado ${currentIndex + 1}`}
            fill
            className="object-contain"
            quality={90}
            priority
          />
        </div>

        {validImages.length > 1 && (
          <>
            <button
              onClick={goPrev}
              className="absolute left-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-all z-10"
              aria-label="Resultado anterior"
            >
              ‹
            </button>
            <button
              onClick={goNext}
              className="absolute right-2 top-1/2 -translate-y-1/2 w-10 h-10 rounded-full bg-black/70 hover:bg-black text-white flex items-center justify-center transition-all z-10"
              aria-label="Próximo resultado"
            >
              ›
            </button>
          </>
        )}
      </div>

      {validImages.length > 1 && (
        <div className="flex flex-col items-center gap-3">
          {/* Dot indicators */}
          <div className="flex gap-2">
            {validImages.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentIndex(index)}
                className={`h-2 rounded-full transition-all ${
                  index === currentIndex ? "bg-black w-8" : "bg-gray-300 w-2 hover:bg-gray-400"
                }`}
                aria-label={`Resultado ${index + 1}`}
              />
            ))}
          </div>

          {/* Counter */}
          <div className="text-sm font-medium text-gray-700">
            {currentIndex + 1} de {validImages.length}
          </div>
        </div>
      )}
    </div>
  )
}
