"use client"

import { useState } from "react"
import { supabase } from "@/lib/supabase"
import {
    Store, Phone, MapPin, Mail, Lock,
    Eye, EyeOff, AlertCircle,
    Utensils, ShoppingBag, Loader2
} from "lucide-react"

export default function RegisterStore() {
    const [storeName, setStoreName] = useState("")
    const [phone, setPhone] = useState("")
    const [address, setAddress] = useState("")
    const [city, setCity] = useState("")
    const [description, setDescription] = useState("")
    const [email, setEmail] = useState("")
    const [password, setPassword] = useState("")
    const [confirmPassword, setConfirmPassword] = useState("")
    const [businessType, setBusinessType] = useState("fnb")
    const [loading, setLoading] = useState(false)
    const [showPassword, setShowPassword] = useState(false)
    const [showConfirmPassword, setShowConfirmPassword] = useState(false)
    const [passwordError, setPasswordError] = useState("")

    const generateSlug = (name: string) => {
        return name.toLowerCase().replace(/[^a-z0-9 ]/g, "").replace(/\s+/g, "-")
    }

    const validatePassword = () => {
        if (password !== confirmPassword) {
            setPasswordError("Password tidak cocok")
            return false
        }
        if (password.length < 6) {
            setPasswordError("Password minimal 6 karakter")
            return false
        }
        setPasswordError("")
        return true
    }

    const handleRegister = async () => {
        if (!storeName || !email || !password || !confirmPassword) {
            alert("Semua field wajib diisi")
            return
        }

        if (!validatePassword()) return

        setLoading(true)

        const slug = generateSlug(storeName)

        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        })

        if (authError) {
            alert(authError.message)
            setLoading(false)
            return
        }

        const userId = authData.user?.id

        const { data: merchantData, error: merchantError } = await supabase
            .from("merchants")
            .insert([{
                store_name: storeName,
                slug,
                phone,
                address,
                city,
                description,
                business_type: businessType,
                status: "pending",
            }])
            .select()
            .single()

        if (merchantError) {
            alert(merchantError.message)
            setLoading(false)
            return
        }

        await supabase.from("users").insert([{
            id: userId,
            merchant_id: merchantData.id,
            role: "owner",
        }])

        alert("Toko berhasil didaftarkan.")
        setLoading(false)
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-sky-50 flex items-center justify-center p-4 py-12">
            <div className="w-full max-w-3xl">

                {/* HEADER */}
                <div className="text-center mb-10">
                    <img
                        src="/image/jaraga.png"
                        className="h-24 mx-auto mb-4"
                    />
                    <h1 className="text-3xl font-black text-gray-900">
                        Daftar Toko Baru
                    </h1>
                    <p className="text-gray-500 mt-2">
                        Mulai kembangkan bisnismu
                    </p>
                </div>

                {/* CARD */}
                <div className="bg-white rounded-[2.5rem] border border-sky-100 p-8 shadow-sm space-y-6">

                    {/* INFORMASI TOKO */}
                    <div className="space-y-4">
                        <p className="text-xs font-bold text-gray-400 uppercase">Informasi Toko</p>

                        <input
                            type="text"
                            placeholder="Nama Toko"
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            className="input-modern"
                        />

                        {/* BUSINESS TYPE */}
                        <div className="grid grid-cols-2 gap-4">
                            <button
                                type="button"
                                onClick={() => setBusinessType("fnb")}
                                className={`card-type ${businessType === "fnb" && "active"}`}
                            >
                                <Utensils size={24} />
                                FnB
                            </button>

                            <button
                                type="button"
                                onClick={() => setBusinessType("retail")}
                                className={`card-type ${businessType === "retail" && "active"}`}
                            >
                                <ShoppingBag size={24} />
                                Retail
                            </button>
                        </div>

                        <input
                            type="tel"
                            placeholder="Nomor HP"
                            value={phone}
                            onChange={(e) => setPhone(e.target.value)}
                            className="input-modern"
                        />

                        <input
                            type="text"
                            placeholder="Kota"
                            value={city}
                            onChange={(e) => setCity(e.target.value)}
                            className="input-modern"
                        />

                        <textarea
                            placeholder="Alamat"
                            value={address}
                            onChange={(e) => setAddress(e.target.value)}
                            className="input-modern"
                        />

                        <textarea
                            placeholder="Deskripsi"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            className="input-modern"
                        />
                    </div>

                    {/* ACCOUNT */}
                    <div className="space-y-4">
                        <p className="text-xs font-bold text-gray-400 uppercase">Akun</p>

                        <input
                            type="email"
                            placeholder="Email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            className="input-modern"
                        />

                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                placeholder="Password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                className="input-modern pr-10"
                            />
                            <button
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute right-3 top-3"
                            >
                                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                            </button>
                        </div>

                        <div className="relative">
                            <input
                                type={showConfirmPassword ? "text" : "password"}
                                placeholder="Confirm Password"
                                value={confirmPassword}
                                onChange={(e) => setConfirmPassword(e.target.value)}
                                className="input-modern pr-10"
                            />
                        </div>

                        {passwordError && (
                            <p className="text-red-500 text-sm">{passwordError}</p>
                        )}
                    </div>

                    {/* BUTTON */}
                    <button
                        onClick={handleRegister}
                        disabled={loading}
                        className="btn-modern"
                    >
                        {loading ? <Loader2 className="animate-spin" /> : "Daftar"}
                    </button>
                </div>
            </div>
        </div>
    )
}