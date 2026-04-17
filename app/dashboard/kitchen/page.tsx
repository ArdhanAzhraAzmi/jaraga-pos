"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Clock, Package, CheckCircle, ChefHat, Calendar } from "lucide-react"

export default function KitchenPage() {
    const [orders, setOrders] = useState<any[]>([])
    const [merchantId, setMerchantId] = useState<string | null>(null)

    useEffect(() => {
        const fetchOrders = async () => {
            const { data: userData } = await supabase.auth.getUser()
            if (!userData.user) return

            const { data: user } = await supabase
                .from("users")
                .select("merchant_id")
                .eq("id", userData.user.id)
                .single()

            if (!user) return

            setMerchantId(user.merchant_id)

            const { data } = await supabase
                .from("orders")
                .select("*, tables(table_number)")
                .eq("merchant_id", user.merchant_id)
                .in("status", ["pending", "processing"])
                .order("created_at", { ascending: true })

            if (data) setOrders(data)
        }

        fetchOrders()

        const interval = setInterval(fetchOrders, 3000)
        return () => clearInterval(interval)
    }, [])

    const updateStatus = async (orderId: string, newStatus: string) => {
        await supabase
            .from("orders")
            .update({ status: newStatus })
            .eq("id", orderId)

        // Optimistic update
        setOrders((prev) =>
            newStatus === "done"
                ? prev.filter((o) => o.id !== orderId)
                : prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
        )
    }

    const getStatusBadge = (status: string) => {
        switch (status) {
            case "pending":
                return {
                    bg: "bg-yellow-100 dark:bg-yellow-900/30",
                    text: "text-yellow-700 dark:text-yellow-400",
                    icon: <Clock size={14} className="mr-1" />,
                    label: "Pending",
                }
            case "processing":
                return {
                    bg: "bg-blue-100 dark:bg-blue-900/30",
                    text: "text-blue-700 dark:text-blue-400",
                    icon: <Package size={14} className="mr-1" />,
                    label: "Processing",
                }
            default:
                return {
                    bg: "bg-gray-100 dark:bg-gray-700",
                    text: "text-gray-700 dark:text-gray-300",
                    icon: null,
                    label: status,
                }
        }
    }

    const formatTime = (dateString: string) => {
        const date = new Date(dateString)
        return date.toLocaleTimeString("id-ID", {
            hour: "2-digit",
            minute: "2-digit",
        })
    }

    const pendingOrders = orders.filter((o) => o.status === "pending")
    const processingOrders = orders.filter((o) => o.status === "processing")

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Kitchen Display
                </h1>
                <div className="flex gap-4 text-sm">
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-yellow-400"></span>
                        <span className="text-gray-600 dark:text-gray-300">Pending: {pendingOrders.length}</span>
                    </div>
                    <div className="flex items-center gap-1">
                        <span className="w-3 h-3 rounded-full bg-blue-400"></span>
                        <span className="text-gray-600 dark:text-gray-300">Processing: {processingOrders.length}</span>
                    </div>
                </div>
            </div>

            {/* Orders Grid */}
            {orders.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-12 text-center">
                    <ChefHat size={48} className="mx-auto text-sky-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Tidak ada order
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Semua order sudah selesai. Istirahat dulu...
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {orders.map((order) => {
                        const status = getStatusBadge(order.status)
                        return (
                            <div
                                key={order.id}
                                className="group bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition-all duration-300 hover:scale-[1.02]"
                            >
                                {/* Card Header */}
                                <div className="p-5 border-b border-sky-100 dark:border-gray-700">
                                    <div className="flex justify-between items-start">
                                        <div>
                                            <div className="flex items-center gap-2 mb-1">
                                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">
                                                    Meja
                                                </span>
                                                <span className="text-2xl font-bold text-gray-900 dark:text-white">
                                                    {order.tables?.table_number || "—"}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                                <Calendar size={12} className="mr-1" />
                                                {formatTime(order.created_at)}
                                            </div>
                                        </div>
                                        <div className={`flex items-center px-3 py-1.5 rounded-full text-xs font-medium ${status.bg} ${status.text}`}>
                                            {status.icon}
                                            {status.label}
                                        </div>
                                    </div>
                                </div>

                                {/* Card Body */}
                                <div className="p-5">
                                    <div className="mb-4">
                                        <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                            Order ID
                                        </div>
                                        <div className="font-mono text-sm text-gray-900 dark:text-white">
                                            #{order.id.slice(0, 8)}
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    {order.status === "pending" && (
                                        <button
                                            onClick={() => updateStatus(order.id, "processing")}
                                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white px-4 py-3 rounded-xl font-medium transition shadow-lg shadow-yellow-200 dark:shadow-yellow-900/30"
                                        >
                                            <Clock size={18} />
                                            Mulai Proses
                                        </button>
                                    )}
                                    {order.status === "processing" && (
                                        <button
                                            onClick={() => updateStatus(order.id, "done")}
                                            className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-4 py-3 rounded-xl font-medium transition shadow-lg shadow-green-200 dark:shadow-green-900/30"
                                        >
                                            <CheckCircle size={18} />
                                            Tandai Selesai
                                        </button>
                                    )}
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}