"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import QRCode from "qrcode"
import { Plus, QrCode, Download, Trash2 } from "lucide-react"

export default function TablesPage() {
    const [tables, setTables] = useState<any[]>([])
    const [tableNumber, setTableNumber] = useState("")
    const [merchantId, setMerchantId] = useState<string | null>(null)
    const [slug, setSlug] = useState("")
    const [qrCodes, setQrCodes] = useState<{ [key: string]: string }>({})
    const [loading, setLoading] = useState(false)

    useEffect(() => {
        const fetchTables = async () => {
            const { data: userData } = await supabase.auth.getUser()
            if (!userData.user) return

            const { data: user } = await supabase
                .from("users")
                .select("merchant_id")
                .eq("id", userData.user.id)
                .single()

            if (!user) return

            setMerchantId(user.merchant_id)

            const { data: merchant } = await supabase
                .from("merchants")
                .select("slug")
                .eq("id", user.merchant_id)
                .single()

            if (merchant) setSlug(merchant.slug)

            const { data } = await supabase
                .from("tables")
                .select("*")
                .eq("merchant_id", user.merchant_id)

            if (data) setTables(data)
        }

        fetchTables()
    }, [])

    // generate QR setiap kali tables atau slug berubah
    useEffect(() => {
        if (!slug || tables.length === 0) return

        const generateQR = async () => {
            const qrMap: { [key: string]: string } = {}

            for (const t of tables) {
                const url = `${window.location.origin}/${slug}/table/${t.table_number}`
                const qr = await QRCode.toDataURL(url)
                qrMap[t.id] = qr
            }

            setQrCodes(qrMap)
        }

        generateQR()
    }, [tables, slug])

    const addTable = async () => {
        if (!merchantId || !tableNumber) return
        setLoading(true)

        await supabase.from("tables").insert([
            {
                merchant_id: merchantId,
                table_number: Number(tableNumber),
            },
        ])

        setTableNumber("")
        setLoading(false)

        const { data } = await supabase
            .from("tables")
            .select("*")
            .eq("merchant_id", merchantId)

        if (data) setTables(data)
    }

    const deleteTable = async (id: string) => {
        if (!confirm("Yakin hapus meja ini?")) return

        await supabase.from("tables").delete().eq("id", id)

        const { data } = await supabase
            .from("tables")
            .select("*")
            .eq("merchant_id", merchantId!)

        if (data) setTables(data)
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Meja & QR Code
                </h1>
            </div>

            {/* Form tambah meja */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Plus size={20} className="text-sky-500" />
                    Tambah Meja Baru
                </h2>

                <div className="flex gap-3">
                    <input
                        type="number"
                        placeholder="Nomor Meja"
                        value={tableNumber}
                        onChange={(e) => setTableNumber(e.target.value)}
                        className="flex-1 px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                    />
                    <button
                        onClick={addTable}
                        disabled={loading}
                        className="bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white px-6 py-2 rounded-xl font-medium shadow-lg shadow-sky-200 dark:shadow-sky-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                    >
                        <Plus size={18} />
                        {loading ? "Menambah..." : "Tambah"}
                    </button>
                </div>
            </div>

            {/* Daftar meja */}
            {tables.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-12 text-center">
                    <QrCode size={48} className="mx-auto text-sky-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Belum ada meja
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Tambahkan meja pertama Anda menggunakan form di atas.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {tables.map((table) => (
                        <div
                            key={table.id}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition group"
                        >
                            <div className="p-4 flex flex-col items-center">
                                <div className="text-lg font-semibold text-gray-900 dark:text-white mb-3">
                                    Meja {table.table_number}
                                </div>

                                {qrCodes[table.id] && (
                                    <div className="bg-white p-2 rounded-xl">
                                        <img
                                            src={qrCodes[table.id]}
                                            alt={`QR Meja ${table.table_number}`}
                                            className="w-40 h-40 object-contain"
                                        />
                                    </div>
                                )}

                                <div className="flex gap-3 mt-4 w-full">
                                    <a
                                        href={qrCodes[table.id]}
                                        download={`meja-${table.table_number}.png`}
                                        className="flex-1 flex items-center justify-center gap-2 bg-sky-100 hover:bg-sky-200 dark:bg-sky-900/30 dark:hover:bg-sky-800/50 text-sky-700 dark:text-sky-300 py-2 rounded-xl transition"
                                    >
                                        <Download size={18} />
                                        <span className="text-sm">Download</span>
                                    </a>
                                    <button
                                        onClick={() => deleteTable(table.id)}
                                        className="flex items-center justify-center gap-2 bg-red-100 hover:bg-red-200 dark:bg-red-900/30 dark:hover:bg-red-800/50 text-red-700 dark:text-red-300 py-2 px-4 rounded-xl transition"
                                    >
                                        <Trash2 size={18} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    )
}