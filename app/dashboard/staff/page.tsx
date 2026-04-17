"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { UserPlus, Mail, Lock, UserCog } from "lucide-react"

export default function StaffPage() {
    const [merchantId, setMerchantId] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [role, setRole] = useState("kasir")
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchMerchant = async () => {
            const { data: userData } = await supabase.auth.getUser()
            if (!userData.user) return

            const { data: user } = await supabase
                .from("users")
                .select("merchant_id")
                .eq("id", userData.user.id)
                .single()

            if (user) setMerchantId(user.merchant_id)
        }

        fetchMerchant()
    }, [])

    const handleCreateStaff = async () => {
        if (!email || !password) {
            alert("Email dan password harus diisi")
            return
        }

        setLoading(true)

        const res = await fetch("/api/create-staff", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                email,
                password,
                role,
                merchant_id: merchantId,
            }),
        })

        const data = await res.json()

        setLoading(false)

        if (!res.ok) {
            alert(data.error || "Gagal membuat staff")
            return
        }

        alert("Staff berhasil dibuat!")
        setEmail("")
        setPassword("")
        setRole("kasir")
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Manajemen Staff
                </h1>
            </div>

            {/* Form Card */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6 max-w-md">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <UserPlus size={20} className="text-sky-500" />
                    Tambah Staff Baru
                </h2>

                <div className="space-y-4">
                    {/* Email */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Email Staff
                        </label>
                        <div className="relative">
                            <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="email"
                                placeholder="staff@example.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                            />
                        </div>
                    </div>

                    {/* Password */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Password
                        </label>
                        <div className="relative">
                            <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <input
                                type="password"
                                placeholder="Minimal 6 karakter"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                            />
                        </div>
                    </div>

                    {/* Role */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Role
                        </label>
                        <div className="relative">
                            <UserCog className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={18} />
                            <select
                                value={role}
                                onChange={(e) => setRole(e.target.value)}
                                className="w-full pl-10 pr-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition appearance-none"
                            >
                                <option value="kasir">Kasir</option>
                                <option value="kitchen">Kitchen</option>
                            </select>
                        </div>
                    </div>

                    {/* Submit Button */}
                    <button
                        onClick={handleCreateStaff}
                        disabled={loading}
                        className="w-full bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white px-4 py-3 rounded-xl font-medium shadow-lg shadow-sky-200 dark:shadow-sky-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                        <UserPlus size={18} />
                        {loading ? "Membuat..." : "Tambah Staff"}
                    </button>
                </div>
            </div>

            {/* Informasi tambahan */}
            <div className="text-sm text-gray-500 dark:text-gray-400 max-w-md">
                <p>Staff akan menerima email dan password yang Anda buat. Mereka dapat login menggunakan kredensial tersebut.</p>
            </div>
        </div>
    )
}