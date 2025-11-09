"use client"

import { useState, useEffect, useMemo } from "react"
import { useRouter } from "next/navigation"
import { useCart } from "@/lib/cart-context"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { CreditCard, QrCode, Barcode, Check, Copy, Download, Loader2, Truck } from "lucide-react"
import Image from "next/image"
import QRCodeLib from "qrcode"
import type { CreateTransactionRequest, IronPayTransactionResponse } from "@/lib/ironpay-types"

export default function CheckoutPage() {
  const router = useRouter()
  const { items, total, clearCart } = useCart()
  const [step, setStep] = useState(1)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const [paymentResponse, setPaymentResponse] = useState<IronPayTransactionResponse | null>(null)
  const [qrCodeImage, setQrCodeImage] = useState<string | null>(null)
  const [copied, setCopied] = useState(false)

  const [shippingInfo, setShippingInfo] = useState({
    name: "",
    phone: "",
    email: "",
    cep: "",
    address: "",
    number: "",
    city: "",
    state: "",
  })

  const [paymentMethod, setPaymentMethod] = useState("pix")
  const [cardInfo, setCardInfo] = useState({
    number: "",
    name: "",
    expiry: "",
    cvv: "",
  })
  const [installments, setInstallments] = useState(1)

  const formatPhone = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 10) {
      return numbers.replace(/(\d{2})(\d{4})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "")
    }
    return numbers.replace(/(\d{2})(\d{5})(\d{0,4})/, "($1) $2-$3").replace(/-$/, "")
  }

  const formatCEP = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    return numbers.replace(/(\d{5})(\d{0,3})/, "$1-$2").replace(/-$/, "")
  }

  const formatCardNumber = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    return numbers.replace(/(\d{4})(?=\d)/g, "$1 ").trim()
  }

  const formatExpiry = (value: string) => {
    const numbers = value.replace(/\D/g, "")
    if (numbers.length <= 2) return numbers
    return numbers.replace(/(\d{2})(\d{0,2})/, "$1/$2")
  }

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" as ScrollBehavior })
  }, [step])

  useEffect(() => {
    if (paymentResponse?.pix_code) {
      QRCodeLib.toDataURL(paymentResponse.pix_code, {
        width: 500,
        margin: 0,
        color: {
          dark: "#000000",
          light: "#FFFFFF",
        },
      })
        .then((url) => {
          setQrCodeImage(url)
        })
        .catch((err) => {
          console.error("[v0] Error generating QR code:", err)
        })
    }
  }, [paymentResponse?.pix_code])

  const handleCepBlur = async () => {
    const cleanCep = shippingInfo.cep.replace(/\D/g, "")
    if (cleanCep.length === 8) {
      try {
        const response = await fetch(`https://viacep.com.br/ws/${cleanCep}/json/`)
        const data = await response.json()
        if (!data.erro) {
          setShippingInfo((prev) => ({
            ...prev,
            address: data.logradouro,
            city: data.localidade,
            state: data.uf,
          }))
        }
      } catch (error) {
        console.error("Erro ao buscar CEP:", error)
      }
    }
  }

  const handleNextStep = () => {
    setError(null)

    if (step === 1) {
      if (
        !shippingInfo.name ||
        !shippingInfo.email ||
        !shippingInfo.phone ||
        !shippingInfo.cep ||
        !shippingInfo.address ||
        !shippingInfo.number
      ) {
        setError("Por favor, preencha todos os campos obrigatórios")
        return
      }

      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
      if (!emailRegex.test(shippingInfo.email)) {
        setError("Por favor, insira um email válido")
        return
      }
    }

    if (step === 2 && paymentMethod === "credit_card") {
      if (!cardInfo.number || !cardInfo.name || !cardInfo.expiry || !cardInfo.cvv) {
        setError("Por favor, preencha todos os dados do cartão")
        return
      }
    }

    setStep(step + 1)
  }

  const handleFinishOrder = async () => {
    setLoading(true)
    setError(null)

    try {
      const generateCPF = () => {
        const randomDigits = () => Math.floor(Math.random() * 10)
        const cpf = Array.from({ length: 9 }, randomDigits)

        let sum = 0
        for (let i = 0; i < 9; i++) {
          sum += cpf[i] * (10 - i)
        }
        let checkDigit1 = 11 - (sum % 11)
        if (checkDigit1 >= 10) checkDigit1 = 0
        cpf.push(checkDigit1)

        sum = 0
        for (let i = 0; i < 10; i++) {
          sum += cpf[i] * (11 - i)
        }
        let checkDigit2 = 11 - (sum % 11)
        if (checkDigit2 >= 10) checkDigit2 = 0
        cpf.push(checkDigit2)

        return cpf.join("")
      }

      const generateUniqueHash = (itemId: string, color?: string) => {
        const timestamp = Date.now()
        const random = Math.random().toString(36).substring(2, 8)
        return `parapele-${itemId}-${color || "default"}-${random}-${timestamp}`.toLowerCase()
      }

      const cartItems = items.map((item) => ({
        product_hash: generateUniqueHash(item.id, item.color),
        title: item.name,
        cover: item.image,
        price: Math.round(item.price * 100),
        quantity: item.quantity,
        operation_type: 1,
        tangible: false,
      }))

      const customer = {
        name: shippingInfo.name,
        email: shippingInfo.email,
        phone_number: shippingInfo.phone.replace(/\D/g, ""),
        document: generateCPF(),
        street_name: shippingInfo.address,
        number: shippingInfo.number,
        neighborhood: shippingInfo.city,
        city: shippingInfo.city,
        state: shippingInfo.state,
        zip_code: shippingInfo.cep.replace(/\D/g, ""),
      }

      const uniqueOfferHash = `parapele-offer-${Date.now()}-${Math.random().toString(36).substring(2, 8)}`

      const transactionData: CreateTransactionRequest = {
        amount: Math.round(total * 100),
        offer_hash: uniqueOfferHash,
        payment_method: paymentMethod as "credit_card" | "pix" | "billet",
        customer,
        cart: cartItems,
        expire_in_days: 1,
        transaction_origin: "api",
        tracking: {
          utm_source: "website",
          utm_medium: "checkout",
        },
        postback_url: `${window.location.origin}/api/ironpay/webhook`,
      }

      if (paymentMethod === "credit_card") {
        const [expMonth, expYear] = cardInfo.expiry.split("/")
        transactionData.card = {
          number: cardInfo.number.replace(/\s/g, ""),
          holder_name: cardInfo.name,
          exp_month: Number.parseInt(expMonth),
          exp_year: Number.parseInt(`20${expYear}`),
          cvv: cardInfo.cvv,
        }
        transactionData.installments = installments
      }

      console.log("[v0] Creating IronPay transaction:", transactionData)

      const response = await fetch("/api/ironpay/create-transaction", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transactionData),
      })

      const result: IronPayTransactionResponse = await response.json()

      console.log("[v0] IronPay response:", result)

      if (!result.success) {
        throw new Error(result.error || "Erro ao processar pagamento")
      }

      setPaymentResponse(result)

      if (paymentMethod === "credit_card") {
        if (result.status === "paid") {
          clearCart()
          setStep(4)
        } else {
          throw new Error("Pagamento não aprovado. Verifique os dados do cartão.")
        }
      } else {
        setStep(4)
      }
    } catch (err) {
      console.error("[v0] Error processing payment:", err)
      setError(err instanceof Error ? err.message : "Erro ao processar pagamento")
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const deliveryInfo = useMemo(() => {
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

  if (items.length === 0 && step !== 4) {
    return (
      <div className="min-h-screen flex items-center justify-center p-4">
        <div className="text-center">
          <h2 className="text-2xl font-bold mb-4">Carrinho vazio</h2>
          <Button onClick={() => router.push("/")}>Voltar para loja</Button>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="bg-white border-b sticky top-0 z-10">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-4">
          <h1 className="text-lg font-semibold">
            {step === 1 && "Informações de Entrega"}
            {step === 2 && "Forma de Pagamento"}
            {step === 3 && "Revisar Pedido"}
            {step === 4 && paymentMethod === "credit_card" && "Pedido Confirmado"}
            {step === 4 && paymentMethod === "pix" && "Pagamento PIX"}
            {step === 4 && paymentMethod === "billet" && "Pagamento Boleto"}
          </h1>
        </div>

        {step < 4 && (
          <div className="max-w-2xl mx-auto px-4 pb-4">
            <div className="flex gap-2">
              {[1, 2, 3].map((s) => (
                <div
                  key={s}
                  className={`h-1 flex-1 rounded-full transition-colors ${s <= step ? "bg-pink-500" : "bg-gray-200"}`}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="max-w-2xl mx-auto p-4 pb-32">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-4">
            <p className="text-sm">{error}</p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-4 space-y-5">
              <div>
                <Label htmlFor="name" className="text-base mb-2 block">
                  Nome Completo *
                </Label>
                <Input
                  id="name"
                  value={shippingInfo.name}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, name: e.target.value })}
                  placeholder="Seu nome completo"
                  className="h-12 text-base"
                />
              </div>

              <div>
                <Label htmlFor="email" className="text-base mb-2 block">
                  Email *
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={shippingInfo.email}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, email: e.target.value })}
                  placeholder="seu@email.com"
                  className="h-12 text-base"
                />
              </div>

              <div>
                <Label htmlFor="phone" className="text-base mb-2 block">
                  Telefone *
                </Label>
                <Input
                  id="phone"
                  value={shippingInfo.phone}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, phone: formatPhone(e.target.value) })}
                  placeholder="(00) 00000-0000"
                  maxLength={15}
                  className="h-12 text-base"
                />
              </div>

              <div>
                <Label htmlFor="cep" className="text-base mb-2 block">
                  CEP *
                </Label>
                <Input
                  id="cep"
                  value={shippingInfo.cep}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, cep: formatCEP(e.target.value) })}
                  onBlur={handleCepBlur}
                  placeholder="00000-000"
                  maxLength={9}
                  className="h-12 text-base"
                />
              </div>

              <div>
                <Label htmlFor="address" className="text-base mb-2 block">
                  Endereço *
                </Label>
                <Input
                  id="address"
                  value={shippingInfo.address}
                  onChange={(e) => setShippingInfo({ ...shippingInfo, address: e.target.value })}
                  placeholder="Rua, Avenida..."
                  className="h-12 text-base"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="number" className="text-base mb-2 block">
                    Número *
                  </Label>
                  <Input
                    id="number"
                    value={shippingInfo.number}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, number: e.target.value })}
                    placeholder="123"
                    className="h-12 text-base"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city" className="text-base mb-2 block">
                    Cidade *
                  </Label>
                  <Input
                    id="city"
                    value={shippingInfo.city}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, city: e.target.value })}
                    placeholder="Sua cidade"
                    className="h-12 text-base"
                  />
                </div>
                <div>
                  <Label htmlFor="state" className="text-base mb-2 block">
                    Estado *
                  </Label>
                  <Input
                    id="state"
                    value={shippingInfo.state}
                    onChange={(e) => setShippingInfo({ ...shippingInfo, state: e.target.value.toUpperCase() })}
                    placeholder="UF"
                    maxLength={2}
                    className="h-12 text-base"
                  />
                </div>
              </div>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-4">
              <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod}>
                <div className="space-y-3">
                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 min-h-[56px]">
                    <RadioGroupItem value="pix" id="pix" />
                    <Label htmlFor="pix" className="flex items-center gap-2 cursor-pointer flex-1 text-base">
                      <QrCode className="w-5 h-5" />
                      <span>PIX - Aprovação Instantânea</span>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 min-h-[56px]">
                    <RadioGroupItem value="credit_card" id="credit_card" />
                    <Label htmlFor="credit_card" className="flex items-center gap-2 cursor-pointer flex-1 text-base">
                      <CreditCard className="w-5 h-5" />
                      <span>Cartão de Crédito</span>
                    </Label>
                  </div>

                  <div className="flex items-center space-x-3 p-4 border rounded-lg cursor-pointer hover:bg-gray-50 min-h-[56px]">
                    <RadioGroupItem value="billet" id="billet" />
                    <Label htmlFor="billet" className="flex items-center gap-2 cursor-pointer flex-1 text-base">
                      <Barcode className="w-5 h-5" />
                      <span>Boleto Bancário</span>
                    </Label>
                  </div>
                </div>
              </RadioGroup>
            </div>

            {paymentMethod === "credit_card" && (
              <div className="bg-white rounded-lg p-4 space-y-5">
                <div>
                  <Label htmlFor="cardNumber" className="text-base mb-2 block">
                    Número do Cartão
                  </Label>
                  <Input
                    id="cardNumber"
                    value={cardInfo.number}
                    onChange={(e) => setCardInfo({ ...cardInfo, number: formatCardNumber(e.target.value) })}
                    placeholder="0000 0000 0000 0000"
                    maxLength={19}
                    className="h-12 text-base"
                  />
                </div>

                <div>
                  <Label htmlFor="cardName" className="text-base mb-2 block">
                    Nome no Cartão
                  </Label>
                  <Input
                    id="cardName"
                    value={cardInfo.name}
                    onChange={(e) => setCardInfo({ ...cardInfo, name: e.target.value.toUpperCase() })}
                    placeholder="Nome como está no cartão"
                    className="h-12 text-base"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="expiry" className="text-base mb-2 block">
                      Validade
                    </Label>
                    <Input
                      id="expiry"
                      value={cardInfo.expiry}
                      onChange={(e) => setCardInfo({ ...cardInfo, expiry: formatExpiry(e.target.value) })}
                      placeholder="MM/AA"
                      maxLength={5}
                      className="h-12 text-base"
                    />
                  </div>
                  <div>
                    <Label htmlFor="cvv" className="text-base mb-2 block">
                      CVV
                    </Label>
                    <Input
                      id="cvv"
                      value={cardInfo.cvv}
                      onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value.replace(/\D/g, "") })}
                      placeholder="123"
                      maxLength={4}
                      className="h-12 text-base"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="installments" className="text-base mb-2 block">
                    Parcelas
                  </Label>
                  <select
                    id="installments"
                    value={installments}
                    onChange={(e) => setInstallments(Number.parseInt(e.target.value))}
                    className="w-full h-12 px-3 text-base border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-pink-500"
                  >
                    {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => (
                      <option key={num} value={num}>
                        {num}x de R$ {(total / num).toFixed(2)} {num === 1 ? "à vista" : ""}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {paymentMethod === "pix" && (
              <div className="bg-white rounded-lg p-4 text-center">
                <QrCode className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-sm text-gray-600">
                  Após confirmar o pedido, você receberá o QR Code para pagamento instantâneo via PIX
                </p>
              </div>
            )}

            {paymentMethod === "billet" && (
              <div className="bg-white rounded-lg p-4 text-center">
                <Barcode className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                <p className="text-sm text-gray-600">
                  Após confirmar o pedido, você receberá o boleto para pagamento em até 1 dia útil
                </p>
              </div>
            )}
          </div>
        )}

        {step === 3 && (
          <div className="space-y-4">
            <div className="bg-white rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Endereço de Entrega</h3>
                <Button variant="ghost" size="sm" onClick={() => setStep(1)}>
                  Editar
                </Button>
              </div>
              <div className="text-sm text-gray-600 space-y-1">
                <p className="font-medium text-gray-900">{shippingInfo.name}</p>
                <p>{shippingInfo.email}</p>
                <p>{shippingInfo.phone}</p>
                <p>
                  {shippingInfo.address}, {shippingInfo.number}
                </p>
                <p>
                  {shippingInfo.city} - {shippingInfo.state}
                </p>
                <p>CEP: {shippingInfo.cep}</p>
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold">Forma de Pagamento</h3>
                <Button variant="ghost" size="sm" onClick={() => setStep(2)}>
                  Editar
                </Button>
              </div>
              <div className="text-sm text-gray-600">
                {paymentMethod === "credit_card" && (
                  <div className="flex items-center gap-2">
                    <CreditCard className="w-5 h-5" />
                    <span>
                      Cartão de Crédito - {installments}x de R$ {(total / installments).toFixed(2)}
                    </span>
                  </div>
                )}
                {paymentMethod === "pix" && (
                  <div className="flex items-center gap-2">
                    <QrCode className="w-5 h-5" />
                    <span>PIX</span>
                  </div>
                )}
                {paymentMethod === "billet" && (
                  <div className="flex items-center gap-2">
                    <Barcode className="w-5 h-5" />
                    <span>Boleto Bancário</span>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-white rounded-lg p-4">
              <h3 className="font-semibold mb-3">Itens do Pedido</h3>
              <div className="space-y-3">
                {items.map((item) => (
                  <div key={`${item.id}-${item.color}`} className="flex gap-3">
                    <div className="relative w-16 h-16 bg-gray-100 rounded-lg overflow-hidden flex-shrink-0">
                      <Image src={item.image || "/placeholder.svg"} alt={item.name} fill className="object-cover" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{item.name}</p>
                      <p className="text-xs text-gray-500">Cor: {item.color}</p>
                      <p className="text-xs text-gray-500">Qtd: {item.quantity}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-semibold">R$ {(item.price * item.quantity).toFixed(2)}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-white rounded-lg p-4 space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Subtotal</span>
                <span>R$ {total.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600">Frete</span>
                <span className="text-green-600">Grátis</span>
              </div>
              <div className="bg-gray-50 rounded-lg p-3 -mx-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Truck className="w-4 h-4 text-gray-600" />
                    <span className="text-xs text-gray-600">Chegará em 4 dias</span>
                  </div>
                  <span className="text-sm font-semibold text-gray-900">
                    {deliveryInfo.date} - {deliveryInfo.dayName}
                  </span>
                </div>
              </div>
              <div className="border-t pt-2 flex justify-between font-semibold">
                <span>Total</span>
                <span className="text-lg">R$ {total.toFixed(2)}</span>
              </div>
            </div>
          </div>
        )}

        {step === 4 && (
          <div>
            {paymentMethod === "credit_card" && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Check className="w-10 h-10 text-green-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Pagamento Aprovado!</h2>
                <p className="text-gray-600 mb-8">
                  Seu pedido foi confirmado e o pagamento foi processado com sucesso. Você receberá um e-mail com os
                  detalhes.
                </p>
                <Button onClick={() => router.push("/")} className="w-full max-w-xs">
                  Voltar para Loja
                </Button>
              </div>
            )}

            {paymentMethod === "pix" && paymentResponse && (
              <div className="-mx-4 -mt-4">
                {qrCodeImage && (
                  <div className="w-full bg-white flex items-center justify-center p-4 sm:p-6">
                    <div className="w-full max-w-sm aspect-square">
                      <Image
                        src={qrCodeImage || "/placeholder.svg"}
                        alt="QR Code PIX"
                        width={500}
                        height={500}
                        className="w-full h-full object-contain"
                        unoptimized
                        priority
                      />
                    </div>
                  </div>
                )}

                {paymentResponse.pix_code && (
                  <div className="px-4 py-4 sm:py-6 bg-white">
                    <div className="max-w-sm mx-auto">
                      <Button
                        onClick={() => copyToClipboard(paymentResponse.pix_code!)}
                        size="lg"
                        className="w-full h-14 text-base font-semibold"
                      >
                        {copied ? (
                          <>
                            <Check className="w-5 h-5 mr-2" />
                            Código Copiado!
                          </>
                        ) : (
                          <>
                            <Copy className="w-5 h-5 mr-2" />
                            Copiar Código PIX
                          </>
                        )}
                      </Button>
                    </div>
                  </div>
                )}

                <div className="px-4 pb-6">
                  <div className="max-w-sm mx-auto">
                    <Accordion type="single" collapsible className="bg-white rounded-lg border">
                      <AccordionItem value="instructions">
                        <AccordionTrigger className="px-4 py-4 text-left font-semibold">
                          Como pagar com PIX Copia e Cola?
                        </AccordionTrigger>
                        <AccordionContent className="px-4 pb-4">
                          <ol className="space-y-3 text-sm text-gray-700">
                            <li className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold">
                                1
                              </span>
                              <span>Clique no botão "Copiar Código PIX" acima</span>
                            </li>
                            <li className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold">
                                2
                              </span>
                              <span>Abra o aplicativo do seu banco</span>
                            </li>
                            <li className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold">
                                3
                              </span>
                              <span>Escolha a opção "Pagar com PIX" ou "PIX Copia e Cola"</span>
                            </li>
                            <li className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold">
                                4
                              </span>
                              <span>Cole o código copiado e confirme o pagamento</span>
                            </li>
                            <li className="flex gap-3">
                              <span className="flex-shrink-0 w-6 h-6 bg-pink-100 text-pink-600 rounded-full flex items-center justify-center text-xs font-bold">
                                5
                              </span>
                              <span>Pronto! Seu pedido será confirmado automaticamente</span>
                            </li>
                          </ol>
                          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
                            <p className="text-xs text-blue-800">
                              <strong>Dica:</strong> Você também pode escanear o QR Code acima diretamente pelo app do
                              seu banco para pagar mais rápido!
                            </p>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    </Accordion>
                  </div>
                </div>
              </div>
            )}

            {paymentMethod === "billet" && paymentResponse && (
              <div className="text-center py-8">
                <div className="w-20 h-20 bg-orange-100 rounded-full flex items-center justify-center mx-auto mb-6">
                  <Barcode className="w-10 h-10 text-orange-600" />
                </div>
                <h2 className="text-2xl font-bold mb-2">Boleto Gerado</h2>
                <p className="text-gray-600 mb-6">
                  Seu boleto foi gerado com sucesso. Pague até o vencimento para confirmar o pedido.
                </p>

                {paymentResponse.boleto_barcode && (
                  <div className="bg-white rounded-lg p-4 mb-6 max-w-md mx-auto">
                    <p className="text-xs text-gray-500 mb-2">Código de Barras</p>
                    <div className="bg-gray-50 p-3 rounded border text-sm break-all mb-3 font-mono">
                      {paymentResponse.boleto_barcode}
                    </div>
                    <Button
                      onClick={() => copyToClipboard(paymentResponse.boleto_barcode!)}
                      variant="outline"
                      className="w-full mb-2"
                    >
                      <Copy className="w-4 h-4 mr-2" />
                      Copiar Código de Barras
                    </Button>
                  </div>
                )}

                {paymentResponse.boleto_url && (
                  <Button
                    onClick={() => window.open(paymentResponse.boleto_url, "_blank")}
                    className="w-full max-w-xs mb-4"
                  >
                    <Download className="w-4 h-4 mr-2" />
                    Baixar Boleto PDF
                  </Button>
                )}

                <p className="text-sm text-gray-500 mb-6">O boleto também foi enviado para seu e-mail</p>

                <Button onClick={() => router.push("/")} variant="outline" className="w-full max-w-xs">
                  Voltar para Loja
                </Button>
              </div>
            )}
          </div>
        )}
      </div>

      {step < 4 && (
        <div className="fixed bottom-0 left-0 right-0 bg-white border-t p-4 safe-area-bottom">
          <div className="max-w-2xl mx-auto">
            {step < 3 && (
              <div className="flex items-center justify-between mb-3">
                <span className="text-sm text-gray-600">Total</span>
                <span className="text-lg font-bold">R$ {total.toFixed(2)}</span>
              </div>
            )}
            <Button
              onClick={step === 3 ? handleFinishOrder : handleNextStep}
              disabled={loading}
              className="w-full h-12 text-base touch-manipulation"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processando...
                </>
              ) : step === 3 ? (
                "Confirmar Pedido"
              ) : (
                "Continuar"
              )}
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}
