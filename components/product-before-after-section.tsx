"use client"

import { BeforeAfterSlider } from "./before-after-slider"

interface ProductBeforeAfterProps {
  results: string[]
  productName: string
}

export function ProductBeforeAfterSection({ results, productName }: ProductBeforeAfterProps) {
  const validResults = results.filter((img) => img)

  if (validResults.length === 0) return null

  return (
    <div className="w-full space-y-6 py-8">
      <h2 className="text-2xl font-bold text-gray-900">Resultados Reais com {productName}</h2>

      <BeforeAfterSlider images={validResults} alt={`Resultado ${productName}`} />
    </div>
  )
}
