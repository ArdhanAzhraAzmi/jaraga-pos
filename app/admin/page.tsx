"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { CheckCircle, XCircle, Store, MapPin, Phone, AlertCircle, Clock, CheckCircle2, ShieldCheck } from "lucide-react"

import { approveMerchantAction, rejectMerchantAction } from "./actions"

export default function AdminPage() {
    const [merchants, setMerchants] = useState<any[]>([])
    const [loading, setLoading] = useState(true)

    const fetchMerchants = async () => {
        const { data } = await supabase
            .from("merchants")
            .select("*")
            .order("created_at", { ascending: false })

        if (data) setMerchants(data)
        setLoading(false)
    }

    useEffect(() => {
        fetchMerchants()
    }, [])

    // ✅ APPROVE
    const approveMerchant = async (id: string) => {
        try {
            await approveMerchantAction(id)
            fetchMerchants()
        } catch (error: any) {
            alert("Gagal menyetujui: " + error.message)
        }
    }

    // ❌ REJECT
    const rejectMerchant = async (id: string) => {
        try {
            await rejectMerchantAction(id)
            fetchMerchants()
        } catch (error: any) {
            alert("Gagal menolak: " + error.message)
        }
    }

    if (loading) {
        return (
            <div className="flex justify-center items-center h-[70vh]">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-indigo-600"></div>
            </div>
        )
    }

    return (
        <div className="p-6 md:p-10 max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
            {/* Header Section */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white dark:bg-slate-800 p-8 rounded-3xl shadow-sm border border-slate-100 dark:border-slate-700">
                <div>
                    <h1 className="text-3xl md:text-4xl font-extrabold text-slate-900 dark:text-white flex items-center gap-3">
                        <ShieldCheck className="text-indigo-500 w-10 h-10" />
                        Super Admin Dashboard
                    </h1>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 text-lg">
                        Kelola persetujuan toko dan data merchant Jaraga POS.
                    </p>
                </div>
                <div className="flex gap-4">
                    <div className="bg-indigo-50 dark:bg-indigo-900/30 px-6 py-3 rounded-2xl border border-indigo-100 dark:border-indigo-800">
                        <p className="text-sm text-indigo-600 dark:text-indigo-400 font-semibold mb-1">Total Toko</p>
                        <p className="text-3xl font-black text-indigo-700 dark:text-indigo-300">{merchants.length}</p>
                    </div>
                </div>
            </div>

            {/* Content Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {merchants.map((m) => (
                    <div
                        key={m.id}
                        className="group relative bg-white dark:bg-slate-800 p-6 rounded-3xl shadow-sm hover:shadow-xl border border-slate-100 dark:border-slate-700 transition-all duration-300 hover:-translate-y-1 flex flex-col h-full overflow-hidden"
                    >
                        {/* Status Label Top Right */}
                        <div className="absolute top-0 right-0 p-4">
                            <span className={`px-4 py-1.5 text-xs font-bold rounded-full flex items-center gap-1.5 shadow-sm ${m.status === "approved"
                                ? "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-800"
                                : m.status === "pending"
                                    ? "bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border border-amber-200 dark:border-amber-800"
                                    : "bg-rose-100 text-rose-700 dark:bg-rose-900/30 dark:text-rose-400 border border-rose-200 dark:border-rose-800"
                                }`}>
                                {m.status === "approved" && <CheckCircle2 size={14} />}
                                {m.status === "pending" && <Clock size={14} />}
                                {m.status === "rejected" && <AlertCircle size={14} />}
                                {m.status.toUpperCase()}
                            </span>
                        </div>

                        {/* Store Info */}
                        <div className="flex-1 mt-2">
                            <div className="flex items-center gap-3 mb-4 text-slate-800 dark:text-slate-100">
                                <div className="p-3 bg-indigo-50 dark:bg-indigo-900/40 rounded-xl text-indigo-600 dark:text-indigo-400">
                                    <Store size={24} />
                                </div>
                                <h2 className="text-xl font-bold line-clamp-1" title={m.name || m.store_name}>
                                    {m.name || m.store_name || "Toko Tanpa Nama"}
                                </h2>
                            </div>

                            <div className="space-y-3 mb-6 text-sm text-slate-600 dark:text-slate-300">
                                <div className="flex items-start gap-3">
                                    <MapPin className="w-5 h-5 text-slate-400 mt-0.5 shrink-0" />
                                    <span className="leading-relaxed">{m.address || "Alamat belum diatur"}, {m.city || "-"}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <Phone className="w-5 h-5 text-slate-400 shrink-0" />
                                    <span>{m.phone || "Nomor belum diatur"}</span>
                                </div>
                            </div>

                            {/* Description Block */}
                            {m.description ? (
                                <div className="bg-slate-50 dark:bg-slate-900/50 p-4 rounded-2xl mb-4 border border-slate-100 dark:border-slate-800">
                                    <p className="text-sm text-slate-500 dark:text-slate-400 italic line-clamp-2">
                                        "{m.description}"
                                    </p>
                                </div>
                            ) : null}
                        </div>

                        {/* Actions */}
                        {m.status === "pending" && (
                            <div className="grid grid-cols-2 gap-3 mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
                                <button
                                    onClick={() => rejectMerchant(m.id)}
                                    className="flex items-center justify-center gap-2 py-2.5 bg-rose-50 hover:bg-rose-100 dark:bg-rose-900/20 dark:hover:bg-rose-900/40 text-rose-600 dark:text-rose-400 border border-transparent hover:border-rose-200 dark:hover:border-rose-800 rounded-xl font-medium transition-all active:scale-95"
                                >
                                    <XCircle size={18} />
                                    Tolak
                                </button>
                                <button
                                    onClick={() => approveMerchant(m.id)}
                                    className="flex items-center justify-center gap-2 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white shadow-md shadow-emerald-500/20 rounded-xl font-medium transition-all hover:-translate-y-0.5 active:translate-y-0 active:scale-95"
                                >
                                    <CheckCircle size={18} />
                                    Setujui
                                </button>
                            </div>
                        )}

                        {/* Status Label bottom alternative if decided */}
                        {m.status !== "pending" && (
                            <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-700">
                                <div className="w-full text-center text-sm py-2 text-slate-400 bg-slate-50 dark:bg-slate-900/50 rounded-xl">
                                    Perlakuan Selesai
                                </div>
                            </div>
                        )}
                    </div>
                ))}

                {merchants.length === 0 && !loading && (
                    <div className="col-span-full py-20 text-center text-slate-500 bg-white dark:bg-slate-800 rounded-3xl border border-dashed border-slate-300 dark:border-slate-700">
                        <Store className="w-16 h-16 mx-auto text-slate-300 mb-4" />
                        <p className="text-xl font-medium">Belum ada toko yang terdaftar.</p>
                    </div>
                )}
            </div>
        </div>
    )
}