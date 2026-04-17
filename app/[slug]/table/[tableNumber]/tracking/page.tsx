"use client"

import { useEffect, useState } from "react"
import { useParams, useSearchParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import {
    CheckCircle2,
    Clock,
    CreditCard,
    ChefHat,
    Star,
    ArrowLeft,
    Loader2,
} from "lucide-react"

const STATUS_STEPS = [
    {
        paymentStatus: "pending",
        orderStatus: null,
        label: "Pesanan Diterima",
        desc: "Pesanan kamu sedang menunggu pembayaran",
        icon: Clock,
        color: "text-yellow-500",
        bg: "bg-yellow-100",
        border: "border-yellow-300",
    },
    {
        paymentStatus: "paid",
        orderStatus: "pending",
        label: "Pembayaran Berhasil",
        desc: "Pembayaran kamu sudah dikonfirmasi",
        icon: CreditCard,
        color: "text-blue-500",
        bg: "bg-blue-100",
        border: "border-blue-300",
    },
    {
        paymentStatus: "paid",
        orderStatus: "processing",
        label: "Sedang Diproses",
        desc: "Pesanan kamu sedang disiapkan di dapur",
        icon: ChefHat,
        color: "text-orange-500",
        bg: "bg-orange-100",
        border: "border-orange-300",
    },
    {
        paymentStatus: "paid",
        orderStatus: "done",
        label: "Selesai!",
        desc: "Pesanan kamu siap. Selamat menikmati! 🎉",
        icon: Star,
        color: "text-green-500",
        bg: "bg-green-100",
        border: "border-green-300",
    },
]

function getStepIndex(order: any): number {
    if (!order) return -1
    if (order.order_status === "done") return 3
    if (order.order_status === "processing") return 2
    if (order.payment_status === "paid") return 1
    return 0
}

export default function TrackingPage() {
    const params = useParams()
    const searchParams = useSearchParams()
    const router = useRouter()
    const slug = params.slug as string
    const tableNumber = Number(params.tableNumber)
    const orderId = searchParams.get("order_id")?.trim()

    const [order, setOrder] = useState<any>(null)
    const [orderItems, setOrderItems] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        const fetchOrder = async () => {
            if (!orderId) {
                setLoading(false)
                return
            }

            setLoading(true)

            console.log("Fetching table order:", orderId)
            const { data: orderData, error: orderError } = await supabase
                .from("orders")
                .select("*")
                .eq("id", orderId)
                .single()

            if (orderError) {
                console.error("Table Order Fetch Error:", orderError)
                setError(orderError.message)
            }
            if (orderData) setOrder(orderData)

            const { data: items } = await supabase
                .from("order_items")
                .select("*, products(name, price)")
                .eq("order_id", orderId)

            if (items) setOrderItems(items)

            setLoading(false)
        }

        fetchOrder()

        // Realtime subscription — status update otomatis
        const channel = supabase
            .channel(`order-tracking-${orderId}`)
            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "orders",
                    filter: `id=eq.${orderId}`,
                },
                (payload) => {
                    setOrder((prev: any) => ({ ...prev, ...payload.new }))
                }
            )
            .subscribe()

        return () => {
            supabase.removeChannel(channel)
        }
    }, [orderId])

    const currentStepIndex = getStepIndex(order)

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-sky-600">
                    <Loader2 size={32} className="animate-spin" />
                    <span className="font-medium">Memuat status pesanan...</span>
                </div>
            </div>
        )
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center p-4">
                <div className="text-center bg-white rounded-2xl shadow-lg p-8">
                    <h2 className="text-xl font-bold text-gray-800 mb-2">Pesanan tidak ditemukan</h2>
                    {error && (
                        <div className="bg-red-50 text-red-500 p-2 rounded mb-4 text-xs font-mono break-all">
                            DEBUG: {error}
                        </div>
                    )}
                    <p className="text-gray-500 mb-4 text-sm">
                        ID: <code className="bg-gray-100 px-1 rounded">{orderId || 'MISSING'}</code>
                    </p>
                    <button
                        onClick={() => router.push(`/${slug}/table/${tableNumber}`)}
                        className="bg-sky-500 hover:bg-sky-600 text-white px-6 py-2 rounded-xl font-medium transition"
                    >
                        Kembali ke Menu
                    </button>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 pb-12">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10 border-b border-sky-100">
                <div className="container mx-auto px-4 py-4 flex items-center gap-3">
                    <button
                        onClick={() => router.push(`/${slug}/table/${tableNumber}`)}
                        className="p-2 hover:bg-sky-100 rounded-full transition text-sky-600"
                    >
                        <ArrowLeft size={20} />
                    </button>
                    <div>
                        <h1 className="text-lg font-bold text-gray-900">Status Pesanan</h1>
                        <p className="text-xs text-gray-500">
                            Meja {order.table_number} · Order #{order.order_number}
                        </p>
                    </div>
                </div>
            </header>

            <div className="container mx-auto px-4 py-8 max-w-lg space-y-6">

                {/* Status Timeline */}
                <div className="bg-white rounded-2xl shadow-lg border border-sky-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-6">Tracking Pesanan</h2>
                    <div className="space-y-0">
                        {STATUS_STEPS.map((step, index) => {
                            const isCompleted = index < currentStepIndex
                            const isActive = index === currentStepIndex
                            const Icon = step.icon

                            return (
                                <div key={index} className="flex gap-4">
                                    {/* Icon + Line */}
                                    <div className="flex flex-col items-center">
                                        <div
                                            className={`w-10 h-10 rounded-full flex items-center justify-center border-2 transition-all duration-500 flex-shrink-0
                                                ${isCompleted ? "bg-green-500 border-green-500" : ""}
                                                ${isActive ? `${step.bg} ${step.border}` : ""}
                                                ${!isCompleted && !isActive ? "bg-gray-100 border-gray-200" : ""}
                                            `}
                                        >
                                            {isCompleted ? (
                                                <CheckCircle2 size={20} className="text-white" />
                                            ) : (
                                                <Icon
                                                    size={18}
                                                    className={isActive ? step.color : "text-gray-400"}
                                                />
                                            )}
                                        </div>
                                        {index < STATUS_STEPS.length - 1 && (
                                            <div
                                                className={`w-0.5 h-10 mt-1 transition-all duration-500 ${index < currentStepIndex ? "bg-green-400" : "bg-gray-200"}`}
                                            />
                                        )}
                                    </div>

                                    {/* Label */}
                                    <div className="pb-8">
                                        <p className={`font-semibold text-sm ${isActive || isCompleted ? "text-gray-900" : "text-gray-400"}`}>
                                            {step.label}
                                            {isActive && (
                                                <span className="ml-2 inline-flex items-center gap-1 text-xs bg-sky-100 text-sky-600 px-2 py-0.5 rounded-full">
                                                    <span className="w-1.5 h-1.5 bg-sky-500 rounded-full animate-pulse" />
                                                    Sekarang
                                                </span>
                                            )}
                                        </p>
                                        <p className={`text-xs mt-0.5 ${isActive || isCompleted ? "text-gray-500" : "text-gray-300"}`}>
                                            {step.desc}
                                        </p>
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                </div>

                {/* Order Items */}
                <div className="bg-white rounded-2xl shadow-lg border border-sky-100 p-6">
                    <h2 className="text-lg font-bold text-gray-900 mb-1">Detail Pesanan</h2>
                    <p className="text-sm text-gray-500 mb-4">atas nama {order.customer_name}</p>
                    <div className="space-y-3">
                        {orderItems.map((item) => (
                            <div key={item.id} className="flex justify-between items-center">
                                <div>
                                    <p className="font-medium text-gray-900">{item.products?.name}</p>
                                    <p className="text-sm text-gray-500">x{item.qty}</p>
                                </div>
                                <p className="font-semibold text-gray-900">
                                    Rp {(item.price * item.qty).toLocaleString()}
                                </p>
                            </div>
                        ))}
                    </div>
                    <div className="border-t mt-4 pt-4 flex justify-between items-center">
                        <span className="font-bold text-gray-900">Total</span>
                        <span className="text-xl font-bold text-sky-600">
                            Rp {order.total_price?.toLocaleString()}
                        </span>
                    </div>
                </div>

                {/* Back Button */}
                <button
                    onClick={() => router.push(`/${slug}/table/${tableNumber}`)}
                    className="w-full flex items-center justify-center gap-2 border-2 border-sky-200 text-sky-600 hover:bg-sky-50 px-4 py-3 rounded-xl font-medium transition"
                >
                    <ArrowLeft size={18} />
                    Kembali ke Menu
                </button>
            </div>
        </div>
    )
}
