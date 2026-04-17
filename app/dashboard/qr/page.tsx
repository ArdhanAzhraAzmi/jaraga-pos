"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import QRCode from "qrcode"
import { Download, QrCode as QrIcon, Link as LinkIcon, Copy } from "lucide-react"

export default function QRPage() {
    const [qrUrl, setQrUrl] = useState<string>("")
    const [storeUrl, setStoreUrl] = useState<string>("")
    const [storeName, setStoreName] = useState<string>("")
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        const fetchStore = async () => {
            const { data: { user } } = await supabase.auth.getUser()
            if (!user) return

            const { data: userData } = await supabase
                .from("users")
                .select("merchant_id")
                .eq("id", user.id)
                .single()

            if (!userData?.merchant_id) return

            const { data: merchant } = await supabase
                .from("merchants")
                .select("slug, store_name")
                .eq("id", userData.merchant_id)
                .single()

            if (merchant) {
                setStoreName(merchant.store_name)
                // Determine origin dynamically based on window
                const origin = typeof window !== "undefined" ? window.location.origin : "http://localhost:3000"
                const fullUrl = `${origin}/${merchant.slug}`
                setStoreUrl(fullUrl)

                try {
                    // Generate QR Code data URL
                    const dataUrl = await QRCode.toDataURL(fullUrl, {
                        width: 400,
                        margin: 2,
                        color: {
                            dark: '#0f172a',  // slate-900 (Dark navy/black)
                            light: '#ffffff'  // white background
                        }
                    })
                    setQrUrl(dataUrl)
                } catch (err) {
                    console.error("Failed to generate QR", err)
                }
            }
            setLoading(false)
        }

        fetchStore()
    }, [])

    const handleDownload = () => {
        if (!qrUrl) return
        const link = document.createElement('a')
        link.download = `QR-${storeName.replace(/\s+/g, '-')}.png`
        link.href = qrUrl
        link.click()
    }

    const copyLink = () => {
        navigator.clipboard.writeText(storeUrl)
        alert("Link toko berhasil disalin!")
    }

    if (loading) {
        return (
            <div className="min-h-[50vh] flex items-center justify-center">
                <div className="animate-pulse text-sky-600 font-medium">Memuat QR Code...</div>
            </div>
        )
    }

    return (
        <div className="max-w-3xl mx-auto space-y-6">
            {/* Elegant Header Banner */}
            <div className="bg-gradient-to-r from-sky-500 to-blue-600 rounded-2xl shadow-lg p-8 text-white flex items-center gap-4">
                <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <QrIcon size={32} />
                </div>
                <div>
                    <h1 className="text-2xl font-bold">QR Menu Toko</h1>
                    <p className="text-sky-100 mt-1">Cetak dan letakkan QR ini di meja atau kasir agar pembeli bisa langsung memesan via smartphone.</p>
                </div>
            </div>

            {/* QR Card Container */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-8 flex flex-col items-center text-center">
                <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">{storeName}</h2>
                <p className="text-gray-500 text-sm mb-6">Scan barcodenya, nikmati menunya!</p>

                {/* Glowing QR wrapper */}
                <div className="relative group mb-10">
                    <div className="absolute -inset-1 bg-gradient-to-r from-sky-400 to-blue-500 rounded-3xl blur opacity-25 group-hover:opacity-50 transition duration-1000 group-hover:duration-200"></div>
                    <div className="relative bg-white p-6 rounded-2xl ring-1 ring-gray-900/5 shadow-xl">
                        {qrUrl ? (
                            <img src={qrUrl} alt={`QR Code ${storeName}`} className="w-64 h-64 object-contain" />
                        ) : (
                            <div className="w-64 h-64 flex items-center justify-center bg-gray-50 rounded-xl text-gray-400 border-2 border-dashed">
                                Gagal merender QR
                            </div>
                        )}
                    </div>
                </div>

                <div className="w-full max-w-md space-y-5">
                    <button
                        onClick={handleDownload}
                        className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-gray-900 to-black hover:from-black hover:to-gray-900 text-white py-3.5 rounded-xl font-bold shadow-lg hover:shadow-xl transition-all hover:-translate-y-0.5"
                    >
                        <Download size={20} />
                        Download File QR (PNG)
                    </button>

                    <div className="flex items-center gap-2 relative">
                        <div className="flex-1 bg-gray-50/50 dark:bg-gray-900/50 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-3.5 flex items-center justify-between">
                            <div className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 truncate">
                                <LinkIcon size={16} className="shrink-0 text-sky-500" />
                                <span className="truncate">{storeUrl}</span>
                            </div>
                        </div>
                        <button
                            onClick={copyLink}
                            className="p-3.5 bg-sky-50 hover:bg-sky-100 dark:bg-sky-900/30 dark:hover:bg-sky-800/50 text-sky-600 dark:text-sky-400 rounded-xl transition duration-200 ease-in-out border border-sky-100 dark:border-sky-800"
                            title="Salin Link Katalog Pembeli"
                        >
                            <Copy size={20} />
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
