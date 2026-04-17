"use client"

import { useEffect, useState } from "react"
import { useParams, useRouter } from "next/navigation"
import { supabase } from "@/lib/supabase"
import { ShoppingCart, Plus, Minus, X, Store, Table as TableIcon, Loader2 } from "lucide-react"

declare global {
    interface Window {
        snap: {
            pay: (token: string, options: object) => void
        }
    }
}

export default function TablePage() {
    const params = useParams()
    const router = useRouter()
    const slug = params.slug as string
    const tableNumber = Number(params.tableNumber)

    const [merchant, setMerchant] = useState<any>(null)
    const [table, setTable] = useState<any>(null)
    const [products, setProducts] = useState<any[]>([])
    const [cart, setCart] = useState<any[]>([])
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState<string | null>(null)
    const [showCart, setShowCart] = useState(false)
    const [checkoutLoading, setCheckoutLoading] = useState(false)

    // Load Midtrans Snap.js
    useEffect(() => {
        const script = document.createElement("script")
        script.src = "https://app.sandbox.midtrans.com/snap/snap.js"
        script.setAttribute("data-client-key", process.env.NEXT_PUBLIC_MIDTRANS_CLIENT_KEY || "")
        script.async = true
        document.head.appendChild(script)
        return () => {
            document.head.removeChild(script)
        }
    }, [])

    useEffect(() => {
        if (!slug) return

        const fetchData = async () => {
            try {
                const { data: merchantData, error: mError } = await supabase
                    .from("merchants")
                    .select("*")
                    .eq("slug", slug)
                    .single()

                if (mError || !merchantData) {
                    setError("Merchant tidak ditemukan")
                    setLoading(false)
                    return
                }

                setMerchant(merchantData)

                const { data: tableData } = await supabase
                    .from("tables")
                    .select("*")
                    .eq("merchant_id", merchantData.id)
                    .eq("table_number", tableNumber)
                    .single()

                if (tableData) setTable(tableData)

                const { data: productData } = await supabase
                    .from("products")
                    .select("*")
                    .eq("merchant_id", merchantData.id)

                if (productData) setProducts(productData)
            } catch (err) {
                setError("Terjadi kesalahan saat memuat data")
            } finally {
                setLoading(false)
            }
        }

        fetchData()
    }, [slug, tableNumber])

    const addToCart = (product: any) => {
        const existing = cart.find((item) => item.id === product.id)

        if (existing) {
            setCart(
                cart.map((item) =>
                    item.id === product.id
                        ? { ...item, qty: item.qty + 1 }
                        : item
                )
            )
        } else {
            setCart([...cart, { ...product, qty: 1 }])
        }
    }

    const updateQty = (productId: string, newQty: number) => {
        if (newQty <= 0) {
            setCart(cart.filter((item) => item.id !== productId))
        } else {
            setCart(
                cart.map((item) =>
                    item.id === productId ? { ...item, qty: newQty } : item
                )
            )
        }
    }

    const removeFromCart = (productId: string) => {
        setCart(cart.filter((item) => item.id !== productId))
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

    const handleCheckout = async () => {
        if (!table) return alert("Meja tidak valid")
        if (cart.length === 0) return alert("Keranjang kosong")

        setCheckoutLoading(true)

        try {
            // 1️⃣ Buat order di database
            const checkoutRes = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    merchant_id: merchant.id,
                    table_id: table.id,
                    table_number: tableNumber,
                    customer_name: "Customer",
                    cart: cart,
                }),
            })

            const checkoutData = await checkoutRes.json()

            if (!checkoutRes.ok) {
                alert("Gagal membuat pesanan")
                console.error(checkoutData)
                setCheckoutLoading(false)
                return
            }

            const { order_id, total: orderTotal } = checkoutData

            // 2️⃣ Minta token Midtrans
            const finish_url = `${window.location.origin}/${slug}/table/${tableNumber}/tracking?order_id=${order_id}`

            const midtransRes = await fetch("/api/midtrans", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    order_id,
                    total: orderTotal,
                    name: "Customer",
                    phone: "08000000000",
                    finish_url
                }),
            })

            const midtransData = await midtransRes.json()

            if (!midtransRes.ok || !midtransData.token) {
                alert("Gagal memproses pembayaran")
                console.error(midtransData)
                setCheckoutLoading(false)
                return
            }

            // 3️⃣ Buka popup Midtrans Snap
            window.snap.pay(midtransData.token, {
                onSuccess: async () => {
                    await fetch("/api/payment-success", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ order_id }),
                    })
                    setCart([])
                    setShowCart(false)
                    router.push(`/${slug}/table/${tableNumber}/tracking?order_id=${order_id}`)
                },
                onPending: async () => {
                    await fetch("/api/payment-success", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ order_id }),
                    })
                    setCart([])
                    setShowCart(false)
                    router.push(`/${slug}/table/${tableNumber}/tracking?order_id=${order_id}`)
                },
                onError: () => {
                    alert("Pembayaran gagal. Silakan coba lagi.")
                },
                onClose: () => {
                    // User tutup popup tanpa bayar — biarkan tetap di halaman
                },
            })

        } catch (err) {
            console.error(err)
            alert("Terjadi kesalahan")
        } finally {
            setCheckoutLoading(false)
        }
    }

    if (loading) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                <div className="flex flex-col items-center gap-3 text-sky-600">
                    <Loader2 size={32} className="animate-spin" />
                    <span className="font-bold text-lg text-sky-600">Menyiapkan Toko...</span>
                    <span className="text-sm text-sky-400 opacity-70">Sedang memuat produk terbaik untuk Anda</span>
                </div>
            </div>
        )
    }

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

    if (!merchant || !table) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 flex items-center justify-center">
                <div className="text-center p-8 bg-white rounded-2xl shadow-lg">
                    <h2 className="text-2xl font-bold text-gray-800 mb-2">Toko atau meja tidak ditemukan</h2>
                    <p className="text-gray-500">Silakan periksa kembali QR code Anda.</p>
                </div>
            </div>
        )
    }

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50">
            {/* Header */}
            <header className="bg-white/80 backdrop-blur-md shadow-sm sticky top-0 z-10 border-b border-sky-100">
                <div className="container mx-auto px-4 py-4 flex justify-between items-center">
                    <div className="flex items-center gap-2">
                        <Store className="h-6 w-6 text-sky-600" />
                        <h1 className="text-xl font-bold text-gray-900">
                            {merchant.store_name}
                        </h1>
                        <div className="flex items-center gap-1 ml-2 bg-sky-100 text-sky-700 px-3 py-1 rounded-full text-sm">
                            <TableIcon size={16} />
                            <span>Meja {tableNumber}</span>
                        </div>
                    </div>
                    <button
                        onClick={() => setShowCart(!showCart)}
                        className="relative p-2 bg-sky-100 rounded-full text-sky-600 hover:bg-sky-200 transition"
                    >
                        <ShoppingCart size={20} />
                        {cart.length > 0 && (
                            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs w-5 h-5 flex items-center justify-center rounded-full">
                                {cart.length}
                            </span>
                        )}
                    </button>
                </div>
            </header>

            <main className="container mx-auto px-4 py-8">
                {/* Products Grid */}
                {products.length === 0 ? (
                    <div className="text-center py-12">
                        <p className="text-gray-500">Belum ada produk tersedia.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {products.map((product) => (
                            <div
                                key={product.id}
                                className="bg-white rounded-2xl shadow-lg border border-sky-100 overflow-hidden hover:shadow-xl transition group"
                            >
                                {/* Product Image */}
                                <div className="aspect-square bg-sky-50 relative">
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-sky-300">
                                            <Store size={48} />
                                        </div>
                                    )}
                                </div>

                                {/* Product Info */}
                                <div className="p-4">
                                    <h3 className="font-semibold text-gray-900 text-lg">
                                        {product.name}
                                    </h3>
                                    <p className="text-sky-600 font-medium mt-1">
                                        Rp {product.price.toLocaleString()}
                                    </p>
                                    <button
                                        onClick={() => addToCart(product)}
                                        className="mt-3 w-full bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white px-4 py-2 rounded-xl font-medium shadow-md shadow-sky-200 transition flex items-center justify-center gap-2"
                                    >
                                        <Plus size={18} />
                                        Tambah
                                    </button>
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </main>

            {/* Cart Sidebar */}
            {showCart && (
                <div className="fixed inset-0 bg-black/50 z-50">
                    <div className="absolute right-0 top-0 h-full w-full max-w-md bg-white shadow-2xl p-6 overflow-y-auto">
                        <div className="flex justify-between items-center mb-6">
                            <h2 className="text-xl font-bold text-gray-900 flex items-center gap-2">
                                <ShoppingCart className="text-sky-600" size={20} />
                                Keranjang
                            </h2>
                            <button
                                onClick={() => setShowCart(false)}
                                className="p-1 hover:bg-gray-100 rounded-full"
                            >
                                <X size={20} />
                            </button>
                        </div>

                        {cart.length === 0 ? (
                            <div className="text-center py-8 text-gray-500">
                                Keranjang masih kosong
                            </div>
                        ) : (
                            <>
                                <div className="space-y-4 mb-6">
                                    {cart.map((item) => (
                                        <div key={item.id} className="flex items-center gap-3 border-b pb-3">
                                            <div className="flex-1">
                                                <div className="font-medium text-gray-900">{item.name}</div>
                                                <div className="text-sm text-gray-500">
                                                    Rp {item.price.toLocaleString()} x {item.qty}
                                                </div>
                                            </div>
                                            <div className="flex items-center gap-2">
                                                <button
                                                    onClick={() => updateQty(item.id, item.qty - 1)}
                                                    className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span className="w-6 text-center font-medium">{item.qty}</span>
                                                <button
                                                    onClick={() => updateQty(item.id, item.qty + 1)}
                                                    className="w-7 h-7 flex items-center justify-center rounded-full bg-gray-100 hover:bg-gray-200"
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                            <button
                                                onClick={() => removeFromCart(item.id)}
                                                className="text-red-500 hover:text-red-600"
                                            >
                                                <X size={18} />
                                            </button>
                                        </div>
                                    ))}
                                </div>

                                <div className="border-t pt-4">
                                    <div className="flex justify-between items-center text-lg font-bold mb-4">
                                        <span>Total</span>
                                        <span className="text-sky-600">Rp {total.toLocaleString()}</span>
                                    </div>
                                    <button
                                        onClick={handleCheckout}
                                        disabled={checkoutLoading}
                                        className="w-full bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 disabled:opacity-60 disabled:cursor-not-allowed text-white px-4 py-3 rounded-xl font-medium shadow-lg shadow-green-200 transition flex items-center justify-center gap-2"
                                    >
                                        {checkoutLoading ? (
                                            <>
                                                <Loader2 size={18} className="animate-spin" />
                                                Memproses...
                                            </>
                                        ) : (
                                            "Bayar Sekarang"
                                        )}
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </div>
    )
}