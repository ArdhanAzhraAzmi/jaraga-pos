"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { ShoppingCart, Plus, Minus, X, Store, User, Phone, Loader2 } from "lucide-react"
import Image from "next/image"

declare global {
    interface Window {
        snap: {
            pay: (token: string, options: object) => void
        }
    }
}

import FnBView from "@/components/FnBView"
import RetailView from "@/components/RetailView"

export default function StorePage() {
    const params = useParams()
    const router = useRouter()
    const slug = params.slug as string

    const [merchant, setMerchant] = useState<any>(null)
    const [products, setProducts] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)

    useEffect(() => {
        if (!slug) return

        const fetchData = async () => {
            try {
                setLoading(true)
                const { data: merchantData, error: mError } = await supabase
                    .from("merchants")
                    .select("id, store_name, slug, business_type, carousel_images")
                    .eq("slug", slug)
                    .single()

                if (mError || !merchantData) {
                    setError("Merchant tidak ditemukan")
                    return
                }

                setMerchant(merchantData)

                const { data: productData } = await supabase
                    .from("products")
                    .select("*")
                    .eq("merchant_id", merchantData.id)
                    .order("category", { ascending: true })

                if (productData) setProducts(productData)
            } catch (err) {
                setError("Terjadi kesalahan saat memuat data")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [slug])

    if (error) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center p-4">
                <div className="text-center bg-white rounded-2xl shadow-lg p-8 max-w-sm">
                    <Store size={48} className="mx-auto text-red-400 mb-4" />
                    <h2 className="text-xl font-bold text-gray-800 mb-2">{error}</h2>
                    <p className="text-gray-500 mb-6">Pastikan link yang kamu buka benar.</p>
                </div>
            </div>
        )
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-sky-600">
                    <Loader2 size={32} className="animate-spin" />
                    <span className="font-bold text-lg">Menyiapkan Toko...</span>
                    <span className="text-sm opacity-70">Sedang memuat produk terbaik untuk Anda</span>
                </div>
            </div>
        )
    }

    if (!merchant) return null

    // Render berdasarkan business_type
    if (merchant.business_type === "retail") {
        return <RetailView merchant={merchant} products={products} slug={slug} />
    }

    // Default ke FnB
    return <FnBView merchant={merchant} products={products} slug={slug} />
}
