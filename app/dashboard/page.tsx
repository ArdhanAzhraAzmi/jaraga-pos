"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import {
    LineChart,
    Line,
    XAxis,
    YAxis,
    Tooltip,
    ResponsiveContainer,
    CartesianGrid,
} from "recharts"
import { DollarSign, ShoppingBag, CheckCircle } from "lucide-react"

export default function Dashboard() {
    const [todayRevenue, setTodayRevenue] = useState(0)
    const [todayOrders, setTodayOrders] = useState(0)
    const [doneOrders, setDoneOrders] = useState(0)
    const [chartData, setChartData] = useState<any[]>([])

    useEffect(() => {
        const fetchDashboard = async () => {
            const { data: userData } = await supabase.auth.getUser()
            if (!userData.user) return

            const { data: user, error: userError } = await supabase
                .from("users")
                .select("merchant_id")
                .eq("id", userData.user.id)
                .single()

            if (userError || !user) return

            const { data: merchant, error: merchantError } = await supabase
                .from("merchants")
                .select("*")
                .eq("id", user.merchant_id)
                .single()

            if (merchantError || !merchant) return

            // Pengecekan status sudah ditangani secara aman oleh layout.tsx

            // ===============================
            // HITUNG HARI INI DARI DATABASE
            // ===============================

            const { data: todayOrdersData } = await supabase
                .from("orders")
                .select("*")
                .eq("merchant_id", user.merchant_id)
                .gte("created_at", new Date().toISOString().split("T")[0])

            if (!todayOrdersData) return

            setTodayOrders(todayOrdersData.length)

            const doneToday = todayOrdersData.filter((o) => o.status === "done")

            setDoneOrders(doneToday.length)

            const revenueToday = doneToday.reduce(
                (sum, o) => sum + o.total_price,
                0
            )

            setTodayRevenue(revenueToday)

            // ===============================
            // 7 DAYS CHART
            // ===============================

            const { data: allOrders } = await supabase
                .from("orders")
                .select("*")
                .eq("merchant_id", user.merchant_id)

            if (!allOrders) return

            const last7Days: any[] = []

            for (let i = 6; i >= 0; i--) {
                const date = new Date()
                date.setDate(date.getDate() - i)

                const dateString = date.toISOString().split("T")[0]

                const dayOrders = allOrders.filter((o) =>
                    o.created_at.startsWith(dateString)
                )

                const dayRevenue = dayOrders
                    .filter((o) => o.status === "done")
                    .reduce((sum, o) => sum + o.total_price, 0)

                last7Days.push({
                    name: date.toLocaleDateString("id-ID", {
                        weekday: "short",
                    }),
                    revenue: dayRevenue,
                })
            }

            setChartData(last7Days)
        }

        fetchDashboard()
    }, [])

    return (
        <div className="space-y-8">
            {/* Header with welcome message */}
            <div className="bg-gradient-to-r from-sky-500 to-blue-500 text-white rounded-2xl shadow-lg p-6">
                <h1 className="text-3xl font-bold mb-2">Welcome back! 👋</h1>
                <p className="text-sky-100">Ringkasan performa toko kamu hari ini.</p>
            </div>

            {/* STAT CARDS */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {/* Revenue Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6 hover:shadow-xl transition group">
                    <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Pendapatan Hari Ini
                        </div>
                        <div className="p-2 bg-sky-100 dark:bg-sky-900/30 rounded-lg text-sky-600 dark:text-sky-400 group-hover:scale-110 transition">
                            <DollarSign size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white">
                        Rp {todayRevenue.toLocaleString()}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        dari order selesai
                    </div>
                </div>

                {/* Total Order Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6 hover:shadow-xl transition group">
                    <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Total Order Hari Ini
                        </div>
                        <div className="p-2 bg-sky-100 dark:bg-sky-900/30 rounded-lg text-sky-600 dark:text-sky-400 group-hover:scale-110 transition">
                            <ShoppingBag size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-gray-900 dark:text-white">
                        {todayOrders}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        termasuk pending & proses
                    </div>
                </div>

                {/* Done Order Card */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6 hover:shadow-xl transition group">
                    <div className="flex items-center justify-between mb-2">
                        <div className="text-sm font-medium text-gray-500 dark:text-gray-400">
                            Order Selesai
                        </div>
                        <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-lg text-green-600 dark:text-green-400 group-hover:scale-110 transition">
                            <CheckCircle size={20} />
                        </div>
                    </div>
                    <div className="text-3xl font-bold text-green-600 dark:text-green-400">
                        {doneOrders}
                    </div>
                    <div className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                        siap diantar / diambil
                    </div>
                </div>
            </div>

            {/* CHART */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6 h-96 transition-colors">
                <h2 className="text-lg font-semibold mb-4 text-gray-900 dark:text-white">
                    Grafik Pendapatan 7 Hari Terakhir
                </h2>

                <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={chartData} margin={{ top: 5, right: 20, left: 10, bottom: 5 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                        <XAxis dataKey="name" stroke="#94A3B8" />
                        <YAxis stroke="#94A3B8" />
                        <Tooltip
                            contentStyle={{
                                backgroundColor: "white",
                                borderColor: "#E2E8F0",
                                borderRadius: "0.75rem",
                                boxShadow: "0 10px 15px -3px rgba(0,0,0,0.1)",
                            }}
                            labelStyle={{ fontWeight: "bold", color: "#1E293B" }}
                        />
                        <Line
                            type="monotone"
                            dataKey="revenue"
                            stroke="#0EA5E9" // sky-500
                            strokeWidth={3}
                            dot={{ fill: "#0EA5E9", strokeWidth: 2 }}
                            activeDot={{ r: 6, fill: "#0284C7" }}
                        />
                    </LineChart>
                </ResponsiveContainer>
            </div>
        </div>
    )
}