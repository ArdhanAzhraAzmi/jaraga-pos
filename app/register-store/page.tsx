"use client";

import { useState } from "react";
import { supabase } from "@/lib/supabase";
import {
    Store,
    Phone,
    MapPin,
    Mail,
    Lock,
    Eye,
    EyeOff,
    Utensils,
    ShoppingBag,
    Loader2,
} from "lucide-react";

export default function RegisterStore() {
    // State form
    const [storeName, setStoreName] = useState("");
    const [phone, setPhone] = useState("");
    const [address, setAddress] = useState("");
    const [city, setCity] = useState("");
    const [description, setDescription] = useState("");
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [businessType, setBusinessType] = useState<"fnb" | "retail">("fnb");

    // UI state
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);

    // Error state per field
    const [errors, setErrors] = useState<Record<string, string>>({});

    const generateSlug = (name: string) => {
        return name
            .toLowerCase()
            .replace(/[^a-z0-9 ]/g, "")
            .replace(/\s+/g, "-");
    };

    const validateForm = () => {
        const newErrors: Record<string, string> = {};

        if (!storeName.trim()) newErrors.storeName = "Nama toko wajib diisi";
        if (!email.trim()) newErrors.email = "Email wajib diisi";
        else if (!/\S+@\S+\.\S+/.test(email)) newErrors.email = "Email tidak valid";

        if (!password) newErrors.password = "Password wajib diisi";
        else if (password.length < 6) newErrors.password = "Password minimal 6 karakter";

        if (!confirmPassword) newErrors.confirmPassword = "Konfirmasi password wajib diisi";
        else if (password !== confirmPassword) newErrors.confirmPassword = "Password tidak cocok";

        if (!phone.trim()) newErrors.phone = "Nomor HP wajib diisi";
        if (!city.trim()) newErrors.city = "Kota wajib diisi";
        if (!address.trim()) newErrors.address = "Alamat wajib diisi";

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleRegister = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!validateForm()) return;

        setLoading(true);

        const slug = generateSlug(storeName);

        // 1. Buat user auth
        const { data: authData, error: authError } = await supabase.auth.signUp({
            email,
            password,
        });

        if (authError) {
            setErrors({ general: authError.message });
            setLoading(false);
            return;
        }

        const userId = authData.user?.id;
        if (!userId) {
            setErrors({ general: "Gagal membuat akun, coba lagi." });
            setLoading(false);
            return;
        }

        // 2. Buat merchant
        const { data: merchantData, error: merchantError } = await supabase
            .from("merchants")
            .insert([
                {
                    store_name: storeName,
                    slug,
                    phone,
                    address,
                    city,
                    description,
                    business_type: businessType,
                    status: "pending",
                },
            ])
            .select()
            .single();

        if (merchantError) {
            // Jika merchant gagal, hapus user auth yang sudah terlanjur dibuat
            await supabase.auth.admin.deleteUser(userId);
            setErrors({ general: merchantError.message });
            setLoading(false);
            return;
        }

        // 3. Buat user profile (relasi ke merchant)
        const { error: userError } = await supabase.from("users").insert([
            {
                id: userId,
                merchant_id: merchantData.id,
                role: "owner",
            },
        ]);

        if (userError) {
            // rollback: hapus merchant & user auth
            await supabase.from("merchants").delete().eq("id", merchantData.id);
            await supabase.auth.admin.deleteUser(userId);
            setErrors({ general: userError.message });
            setLoading(false);
            return;
        }

        // Sukses
        alert("✅ Toko berhasil didaftarkan! Silakan login.");
        // Reset form
        setStoreName("");
        setPhone("");
        setAddress("");
        setCity("");
        setDescription("");
        setEmail("");
        setPassword("");
        setConfirmPassword("");
        setErrors({});
        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4 py-12">
            <div className="w-full max-w-2xl">
                {/* Header */}
                <div className="text-center mb-8">
                    <img src="/image/jaraga.png" alt="Logo" className="h-20 mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-gray-800">Daftar Toko Baru</h1>
                    <p className="text-gray-500 text-sm mt-1">Mulai bisnis Anda dalam hitungan menit</p>
                </div>

                {/* Form Card */}
                <form onSubmit={handleRegister} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-6 space-y-5">
                    {/* Error umum */}
                    {errors.general && (
                        <div className="bg-red-50 text-red-600 text-sm p-3 rounded-xl border border-red-200">
                            {errors.general}
                        </div>
                    )}

                    {/* Informasi Toko */}
                    <div>
                        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                            Informasi Toko
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <div className="relative">
                                    <Store className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="text"
                                        placeholder="Nama Toko"
                                        value={storeName}
                                        onChange={(e) => setStoreName(e.target.value)}
                                        className={`w-full pl-9 pr-4 py-2.5 rounded-xl border ${errors.storeName ? "border-red-300 bg-red-50" : "border-gray-200"
                                            } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition`}
                                    />
                                </div>
                                {errors.storeName && <p className="text-red-500 text-xs mt-1 ml-1">{errors.storeName}</p>}
                            </div>

                            {/* Business Type */}
                            <div className="grid grid-cols-2 gap-3">
                                <button
                                    type="button"
                                    onClick={() => setBusinessType("fnb")}
                                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border transition ${businessType === "fnb"
                                            ? "border-blue-500 bg-blue-50 text-blue-700"
                                            : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    <Utensils size={18} />
                                    <span className="text-sm font-medium">FnB</span>
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setBusinessType("retail")}
                                    className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border transition ${businessType === "retail"
                                            ? "border-blue-500 bg-blue-50 text-blue-700"
                                            : "border-gray-200 bg-white text-gray-600 hover:bg-gray-50"
                                        }`}
                                >
                                    <ShoppingBag size={18} />
                                    <span className="text-sm font-medium">Retail</span>
                                </button>
                            </div>

                            <div>
                                <div className="relative">
                                    <Phone className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="tel"
                                        placeholder="Nomor HP"
                                        value={phone}
                                        onChange={(e) => setPhone(e.target.value)}
                                        className={`w-full pl-9 pr-4 py-2.5 rounded-xl border ${errors.phone ? "border-red-300 bg-red-50" : "border-gray-200"
                                            } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition`}
                                    />
                                </div>
                                {errors.phone && <p className="text-red-500 text-xs mt-1 ml-1">{errors.phone}</p>}
                            </div>

                            <div>
                                <input
                                    type="text"
                                    placeholder="Kota"
                                    value={city}
                                    onChange={(e) => setCity(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl border ${errors.city ? "border-red-300 bg-red-50" : "border-gray-200"
                                        } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition`}
                                />
                                {errors.city && <p className="text-red-500 text-xs mt-1 ml-1">{errors.city}</p>}
                            </div>

                            <div>
                                <textarea
                                    placeholder="Alamat lengkap"
                                    rows={2}
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    className={`w-full px-4 py-2.5 rounded-xl border ${errors.address ? "border-red-300 bg-red-50" : "border-gray-200"
                                        } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none`}
                                />
                                {errors.address && <p className="text-red-500 text-xs mt-1 ml-1">{errors.address}</p>}
                            </div>

                            <div>
                                <textarea
                                    placeholder="Deskripsi (opsional)"
                                    rows={2}
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition resize-none"
                                />
                            </div>
                        </div>
                    </div>

                    {/* Akun */}
                    <div>
                        <h2 className="text-xs font-semibold text-gray-400 uppercase tracking-wide mb-3">
                            Akun Login
                        </h2>
                        <div className="space-y-4">
                            <div>
                                <div className="relative">
                                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type="email"
                                        placeholder="Email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        className={`w-full pl-9 pr-4 py-2.5 rounded-xl border ${errors.email ? "border-red-300 bg-red-50" : "border-gray-200"
                                            } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition`}
                                    />
                                </div>
                                {errors.email && <p className="text-red-500 text-xs mt-1 ml-1">{errors.email}</p>}
                            </div>

                            <div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type={showPassword ? "text" : "password"}
                                        placeholder="Password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        className={`w-full pl-9 pr-10 py-2.5 rounded-xl border ${errors.password ? "border-red-300 bg-red-50" : "border-gray-200"
                                            } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {errors.password && <p className="text-red-500 text-xs mt-1 ml-1">{errors.password}</p>}
                            </div>

                            <div>
                                <div className="relative">
                                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 w-4 h-4" />
                                    <input
                                        type={showConfirmPassword ? "text" : "password"}
                                        placeholder="Konfirmasi Password"
                                        value={confirmPassword}
                                        onChange={(e) => setConfirmPassword(e.target.value)}
                                        className={`w-full pl-9 pr-10 py-2.5 rounded-xl border ${errors.confirmPassword ? "border-red-300 bg-red-50" : "border-gray-200"
                                            } focus:border-blue-400 focus:ring-2 focus:ring-blue-100 outline-none transition`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                        className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                                    </button>
                                </div>
                                {errors.confirmPassword && (
                                    <p className="text-red-500 text-xs mt-1 ml-1">{errors.confirmPassword}</p>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Tombol Daftar */}
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full bg-blue-600 hover:bg-blue-700 text-white font-semibold py-2.5 rounded-xl transition flex items-center justify-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                    >
                        {loading ? <Loader2 className="animate-spin w-4 h-4" /> : null}
                        {loading ? "Memproses..." : "Daftar Toko"}
                    </button>

                    {/* Link Login */}
                    <p className="text-center text-sm text-gray-500">
                        Sudah punya toko?{" "}
                        <a href="/login" className="text-blue-600 hover:underline font-medium">
                            Masuk
                        </a>
                    </p>
                </form>
            </div>
        </div>
    );
}