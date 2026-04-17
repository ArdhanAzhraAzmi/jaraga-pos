"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import {
    Calendar,
    Clock,
    CheckCircle,
    Package,
    ChevronRight,
    CreditCard,
    XCircle,
    Wifi,
} from "lucide-react"

const TABS = [
    { key: "all", label: "Semua" },
    { key: "pending", label: "Pending" },
    { key: "paid", label: "Paid" },
    { key: "processing", label: "Processing" },
    { key: "done", label: "Done" },
]

// Gabungan status untuk filter & tampilan
function getDisplayStatus(order: any): string {
    if (order.payment_status === "cancelled") return "cancelled"
    if (order.order_status === "done") return "done"
    if (order.order_status === "processing") return "processing"
    if (order.payment_status === "paid") return "paid"
    return "pending"
}

export default function OrdersPage() {
    const [orders, setOrders] = useState<any[]>([])
    const [activeTab, setActiveTab] = useState("all")
    const [isLive, setIsLive] = useState(false)

    useEffect(() => {
        const init = async () => {
            const { data: userData } = await supabase.auth.getUser()
            if (!userData.user) return

            const { data: user } = await supabase
                .from("users")
                .select("merchant_id")
                .eq("id", userData.user.id)
                .single()

            if (!user) return

            await loadOrders(user.merchant_id)

            const channel = supabase
                .channel("orders-dashboard")
                .on(
                    "postgres_changes",
                    {
                        event: "*",
                        schema: "public",
                        table: "orders",
                        filter: `merchant_id=eq.${user.merchant_id}`,
                    },
                    async () => {
                        await loadOrders(user.merchant_id)
                    }
                )
                .subscribe((status) => {
                    setIsLive(status === "SUBSCRIBED")
                })

            return () => {
                supabase.removeChannel(channel)
            }
        }

        init()
    }, [])

    const loadOrders = async (mid: string) => {
        const { data } = await supabase
            .from("orders")
            .select("*")
            .eq("merchant_id", mid)
            .order("created_at", { ascending: false })

        if (data) setOrders(data)
    }

    const updateOrderStatus = async (id: string, order_status: string) => {
        await supabase.from("orders").update({ order_status }).eq("id", id)
        setOrders((prev) =>
            prev.map((o) => (o.id === id ? { ...o, order_status } : o))
        )
    }

    const getStatusBadge = (displayStatus: string) => {
        switch (displayStatus) {
            case "pending":
                return { bg: "bg-yellow-100 dark:bg-yellow-900/30", text: "text-yellow-700 dark:text-yellow-400", icon: <Clock size={14} className="mr-1" />, label: "Pending" }
            case "paid":
                return { bg: "bg-blue-100 dark:bg-blue-900/30", text: "text-blue-700 dark:text-blue-400", icon: <CreditCard size={14} className="mr-1" />, label: "Paid" }
            case "processing":
                return { bg: "bg-orange-100 dark:bg-orange-900/30", text: "text-orange-700 dark:text-orange-400", icon: <Package size={14} className="mr-1" />, label: "Processing" }
            case "done":
                return { bg: "bg-green-100 dark:bg-green-900/30", text: "text-green-700 dark:text-green-400", icon: <CheckCircle size={14} className="mr-1" />, label: "Done" }
            case "cancelled":
                return { bg: "bg-red-100 dark:bg-red-900/30", text: "text-red-700 dark:text-red-400", icon: <XCircle size={14} className="mr-1" />, label: "Cancelled" }
            default:
                return { bg: "bg-gray-100 dark:bg-gray-700", text: "text-gray-700 dark:text-gray-300", icon: null, label: displayStatus }
        }
    }

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("id-ID", {
            day: "numeric", month: "short", hour: "2-digit", minute: "2-digit",
        })
    }

    const ordersWithDisplay = orders.map((o) => ({ ...o, _displayStatus: getDisplayStatus(o) }))

    const filteredOrders =
        activeTab === "all"
            ? ordersWithDisplay
            : ordersWithDisplay.filter((o) => o._displayStatus === activeTab)

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Orders</h1>
                    <div className="flex items-center gap-2 mt-1">
                        <div className={`flex items-center gap-1.5 text-xs px-2 py-1 rounded-full ${isLive ? "bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400" : "bg-gray-100 text-gray-500"}`}>
                            <Wifi size={12} />
                            {isLive ? "Live" : "Connecting..."}
                        </div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {filteredOrders.length} order
                        </span>
                    </div>
                </div>
            </div>

            {/* Filter Tabs */}
            <div className="flex gap-2 flex-wrap">
                {TABS.map((tab) => {
                    const count = tab.key === "all"
                        ? ordersWithDisplay.length
                        : ordersWithDisplay.filter((o) => o._displayStatus === tab.key).length
                    return (
                        <button
                            key={tab.key}
                            onClick={() => setActiveTab(tab.key)}
                            className={`px-4 py-2 rounded-xl text-sm font-medium transition-all ${activeTab === tab.key
                                ? "bg-sky-500 text-white shadow-lg shadow-sky-200 dark:shadow-sky-900/30"
                                : "bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-400 border border-gray-200 dark:border-gray-700 hover:border-sky-300"
                                }`}
                        >
                            {tab.label}
                            {count > 0 && (
                                <span className={`ml-1.5 text-xs px-1.5 py-0.5 rounded-full ${activeTab === tab.key ? "bg-white/20" : "bg-gray-100 dark:bg-gray-700 text-gray-500 dark:text-gray-400"}`}>
                                    {count}
                                </span>
                            )}
                        </button>
                    )
                })}
            </div>

            {/* Orders Grid */}
            {filteredOrders.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-12 text-center">
                    <Package size={48} className="mx-auto text-sky-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">Belum ada order</h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        {activeTab === "all" ? "Order akan muncul setelah pelanggan melakukan pemesanan." : `Tidak ada order dengan status "${activeTab}".`}
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredOrders.map((order) => {
                        const status = getStatusBadge(order._displayStatus)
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
                                                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Meja</span>
                                                <span className="text-xl font-bold text-gray-900 dark:text-white">
                                                    {order.table_number || "—"}
                                                </span>
                                            </div>
                                            <div className="flex items-center text-xs text-gray-500 dark:text-gray-400">
                                                <Calendar size={12} className="mr-1" />
                                                {formatDate(order.created_at)}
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
                                    <div className="mb-4 flex justify-between">
                                        <div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Order #</div>
                                            <div className="font-mono text-sm text-gray-900 dark:text-white">
                                                {order.order_number || order.id.slice(0, 8)}
                                            </div>
                                        </div>
                                        {order.customer_name && (
                                            <div className="text-right">
                                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Pelanggan</div>
                                                <div className="text-sm font-medium text-gray-700 dark:text-gray-300">
                                                    {order.customer_name}
                                                </div>
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-end">
                                        <div>
                                            <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">Total Harga</div>
                                            <div className="text-2xl font-bold text-gray-900 dark:text-white">
                                                Rp {order.total_price.toLocaleString()}
                                            </div>
                                        </div>

                                        {/* Action Buttons */}
                                        {(order._displayStatus === "pending" || order._displayStatus === "paid") && (
                                            <button
                                                onClick={() => updateOrderStatus(order.id, "processing")}
                                                className="flex items-center gap-1 bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-lg shadow-orange-200 dark:shadow-orange-900/30"
                                            >
                                                Proses <ChevronRight size={16} />
                                            </button>
                                        )}
                                        {order._displayStatus === "processing" && (
                                            <button
                                                onClick={() => updateOrderStatus(order.id, "done")}
                                                className="flex items-center gap-1 bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-lg shadow-green-200 dark:shadow-green-900/30"
                                            >
                                                Selesai <ChevronRight size={16} />
                                            </button>
                                        )}
                                        {order._displayStatus === "done" && (
                                            <div className="text-sm text-green-600 dark:text-green-400 font-medium flex items-center gap-1">
                                                <CheckCircle size={16} /> Completed
                                            </div>
                                        )}
                                        {order._displayStatus === "cancelled" && (
                                            <div className="text-sm text-red-500 dark:text-red-400 font-medium flex items-center gap-1">
                                                <XCircle size={16} /> Cancelled
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )
                    })}
                </div>
            )}
        </div>
    )
}