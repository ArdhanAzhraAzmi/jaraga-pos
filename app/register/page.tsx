"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import { useRouter } from "next/navigation"
import Link from "next/link"
import { Loader2, Mail, Lock, ArrowRight, Store, UserPlus } from "lucide-react"

export default function RegisterPage() {
    const router = useRouter()
    const [storeName, setStoreName] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState<string | null>(null)

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault()
        setLoading(true)
        setError(null)

        // 1️⃣ Register ke Supabase Auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        })

        if (authError) {
            setError(authError.message)
            setLoading(false)
            return
        }

        const user = authData.user
        if (!user) return

        try {
            // 2️⃣ Buat slug dari nama toko
            const slug = storeName.toLowerCase().replace(/\s+/g, "-")

            // 3️⃣ Insert ke tabel merchants
            const { data: merchantData, error: merchantError } = await supabase
                .from("merchants")
                .insert([
                    {
                        store_name: storeName,
                        slug: slug,
                    },
                ])
                .select()
                .single()

            if (merchantError) throw merchantError

            // 4️⃣ Insert ke tabel users sebagai owner
            const { error: userError } = await supabase.from("users").insert([
                {
                    id: user.id,
                    merchant_id: merchantData.id,
                    name: storeName + " Owner",
                    role: "owner",
                },
            ])

            if (userError) throw userError

            router.push("/dashboard")
            router.refresh()
        } catch (err: any) {
            setError(err.message)
            setLoading(false)
        }
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4 py-12">
            <div className="w-full max-w-md">
                {/* Logo Area (Large) */}
                <div className="text-center mb-10">
                    <img
                        src="/image/jaraga.png"
                        alt="Jaraga Logo"
                        className="h-32 mx-auto object-contain mb-4 transform hover:scale-105 transition duration-500"
                    />
                    <h1 className="text-3xl font-black text-gray-900 tracking-tight">Daftar Toko Baru</h1>
                    <p className="text-gray-500 mt-2 font-medium tracking-wide">Mulai kembangkan bisnismu hari ini</p>
                </div>

                {/* Register Card */}
                <div className="bg-white rounded-[2.5rem] border border-sky-100 p-8 shadow-sm">
                    <form onSubmit={handleRegister} className="space-y-4">
                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Nama Bisnis</label>
                            <div className="relative group">
                                <Store className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-sky-500 transition-colors" size={18} />
                                <input
                                    type="text"
                                    placeholder="Contoh: Kedai Jaraga"
                                    required
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:bg-white transition-all text-gray-900 font-medium"
                                    onChange={(e) => setStoreName(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Email</label>
                            <div className="relative group">
                                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-sky-500 transition-colors" size={18} />
                                <input
                                    type="email"
                                    placeholder="admin@toko.com"
                                    required
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:bg-white transition-all text-gray-900 font-medium"
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>

                        <div className="space-y-1">
                            <label className="text-xs font-bold text-gray-400 uppercase ml-1">Kata Sandi</label>
                            <div className="relative group">
                                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-sky-500 transition-colors" size={18} />
                                <input
                                    type="password"
                                    placeholder="••••••••"
                                    required
                                    minLength={6}
                                    className="w-full pl-12 pr-4 py-3 bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-sky-500/20 focus:bg-white transition-all text-gray-900 font-medium"
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>

                        {error && (
                            <div className="p-3 rounded-xl bg-red-50 text-red-500 text-sm font-medium border border-red-100">
                                {error}
                            </div>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-gradient-to-r from-sky-600 to-blue-600 hover:from-sky-700 hover:to-blue-700 text-white py-4 rounded-2xl font-bold flex items-center justify-center gap-2 transition-all hover:scale-[1.02] active:scale-95 disabled:opacity-70 disabled:hover:scale-100 shadow-xl shadow-sky-200 mt-4"
                        >
                            {loading ? (
                                <Loader2 className="animate-spin" size={20} />
                            ) : (
                                <>
                                    Buat Toko Sekarang
                                    <UserPlus size={20} />
                                </>
                            )}
                        </button>
                    </form>

                    <div className="mt-8 text-center space-y-4">
                        <p className="text-gray-400 text-sm font-medium">
                            Sudah punya akun merchant?
                        </p>
                        <Link
                            href="/login"
                            className="inline-flex items-center gap-2 text-sky-600 font-bold hover:text-sky-700 transition"
                        >
                            Masuk ke Dashboard
                            <div className="bg-sky-100 p-1 rounded-xl">
                                <ArrowRight size={16} />
                            </div>
                        </Link>
                    </div>
                </div>

                <p className="text-center mt-12 text-gray-400 text-xs">
                    Dengan mendaftar, Anda menyetujui Ketentuan Layanan JaragaPOS.
                </p>
            </div>
        </div>
    )
}