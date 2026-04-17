"use client"

import { useEffect, useState } from "react"
import { useRouter } from "next/navigation"
import { ShoppingCart, Plus, Minus, X, Store, User, Phone, Loader2, Search, ChevronRight } from "lucide-react"
import Image from "next/image"

declare global {
    interface Window {
        snap: {
            pay: (token: string, options: object) => void
        }
    }
}

interface FnBViewProps {
    merchant: any
    products: any[]
    slug: string
}

export default function FnBView({ merchant, products, slug }: FnBViewProps) {
    const router = useRouter()
    const [cart, setCart] = useState<any[]>([])
    const [showCart, setShowCart] = useState(false)

    // Modal form customer info
    const [showForm, setShowForm] = useState(false)
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [checkoutLoading, setCheckoutLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [activeCategory, setActiveCategory] = useState("Semua")
    const [carouselIndex, setCarouselIndex] = useState(0)

    // Carousel auto-slide
    useEffect(() => {
        if (!merchant.carousel_images || merchant.carousel_images.length <= 1) return
        const interval = setInterval(() => {
            setCarouselIndex((prev) => (prev + 1) % merchant.carousel_images.length)
        }, 5000)
        return () => clearInterval(interval)
    }, [merchant.carousel_images])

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

    const addToCart = (product: any) => {
        const existing = cart.find((item) => item.id === product.id)
        if (existing) {
            setCart(cart.map((item) =>
                item.id === product.id ? { ...item, qty: item.qty + 1 } : item
            ))
        } else {
            setCart([...cart, { ...product, qty: 1 }])
        }
    }

    const updateQty = (productId: string, newQty: number) => {
        if (newQty <= 0) {
            setCart(cart.filter((item) => item.id !== productId))
        } else {
            setCart(cart.map((item) =>
                item.id === productId ? { ...item, qty: newQty } : item
            ))
        }
    }

    const removeFromCart = (productId: string) => {
        setCart(cart.filter((item) => item.id !== productId))
    }

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)

    const onClickCheckout = () => {
        if (cart.length === 0) return alert("Keranjang kosong")
        setShowCart(false)
        setShowForm(true)
    }

    const handleCheckout = async () => {
        if (!customerName.trim()) return alert("Nama harus diisi")
        setCheckoutLoading(true)

        try {
            const checkoutRes = await fetch("/api/checkout", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    merchant_id: merchant.id,
                    customer_name: customerName.trim(),
                    cart,
                }),
            })

            const checkoutData = await checkoutRes.json()
            if (!checkoutRes.ok) {
                alert("Gagal membuat pesanan: " + (checkoutData.error?.message || ""))
                setCheckoutLoading(false)
                return
            }

            const { order_id, total: orderTotal } = checkoutData

            const finish_url = `${window.location.origin}/${slug}/tracking?order_id=${order_id}`

            const midtransRes = await fetch("/api/midtrans", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({
                    order_id,
                    total: orderTotal,
                    name: customerName.trim(),
                    phone: customerPhone.trim() || "08000000000",
                    finish_url
                }),
            })

            const midtransData = await midtransRes.json()
            if (!midtransRes.ok || !midtransData.token) {
                alert("Gagal memproses pembayaran")
                setCheckoutLoading(false)
                return
            }

            setShowForm(false)

            window.snap.pay(midtransData.token, {
                onSuccess: async () => {
                    await fetch("/api/payment-success", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ order_id }),
                    })
                    setCart([])
                    router.push(`/${slug}/tracking?order_id=${order_id}`)
                },
                onPending: async () => {
                    await fetch("/api/payment-success", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ order_id }),
                    })
                    setCart([])
                    router.push(`/${slug}/tracking?order_id=${order_id}`)
                },
                onError: () => {
                    alert("Pembayaran gagal. Silakan coba lagi.")
                },
                onClose: () => {
                    setShowForm(true)
                },
            })

        } catch (err) {
            console.error(err)
            alert("Terjadi kesalahan")
        } finally {
            setCheckoutLoading(false)
        }
    }

    // Filter products based on search and category
    const filteredProducts = products.filter((p) => {
        const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase())
        const matchesCategory = activeCategory === "Semua" || p.category === activeCategory
        return matchesSearch && matchesCategory
    })

    // Group products by category
    const categories = ["Semua", ...Array.from(new Set(products.map((p) => p.category || "Lainnya")))]
    const groupedProducts = filteredProducts.reduce((acc: any, p) => {
        const cat = p.category || "Lainnya"
        if (!acc[cat]) acc[cat] = []
        acc[cat].push(p)
        return acc
    }, {})

    return (
        <div className="min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 pb-24">
            {/* Sticky Header */}
            <header className="bg-white/80 backdrop-blur-md border-b border-sky-100 sticky top-0 z-30 p-4">
                <div className="container mx-auto max-w-2xl flex justify-between items-center">
                    <div className="flex items-center gap-3">
                        <img src="/image/jaraga.png" alt="Jaraga Logo" className="h-10 w-auto object-contain" />
                        <div>
                            <h1 className="text-xl font-black text-gray-900 leading-tight">
                                {merchant.store_name}
                            </h1>
                            <p className="text-sky-500 text-[10px] font-black uppercase tracking-widest">
                                FnB Partner
                            </p>
                        </div>
                    </div>
                </div>
            </header>

            {/* Carousel Section (Scrollable) */}
            {merchant.carousel_images && merchant.carousel_images.length > 0 && (
                <div className="px-4 pt-4 pb-2">
                    <div className="max-w-2xl mx-auto">
                        <div className="relative aspect-[21/9] rounded-3xl overflow-hidden border border-sky-100 group">
                            <div
                                className="flex transition-transform duration-500 ease-out h-full"
                                style={{ transform: `translateX(-${carouselIndex * 100}%)` }}
                            >
                                {merchant.carousel_images.map((img: string, i: number) => (
                                    <img key={i} src={img} alt={`Promo ${i + 1}`} className="w-full h-full object-cover shrink-0" />
                                ))}
                            </div>
                            {/* Dots */}
                            {merchant.carousel_images.length > 1 && (
                                <div className="absolute bottom-3 left-1/2 -translate-x-1/2 flex gap-1.5 px-2 py-1 bg-black/20 backdrop-blur-md rounded-full">
                                    {merchant.carousel_images.map((_: any, i: number) => (
                                        <div
                                            key={i}
                                            className={`w-1.5 h-1.5 rounded-full transition-all ${carouselIndex === i ? 'bg-white w-4' : 'bg-white/50'}`}
                                        />
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            )}

            <main className="container mx-auto px-4 py-6 max-w-2xl">
                {/* Search & Categories (Scrolls) */}
                <div className="space-y-4 mb-6">
                    {/* Search Bar */}
                    <div className="relative">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" size={18} />
                        <input
                            type="text"
                            placeholder="Cari menu favoritmu..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className="w-full pl-12 pr-4 py-3 bg-white rounded-2xl border border-sky-100 focus:outline-none focus:ring-2 focus:ring-sky-500 transition"
                        />
                    </div>

                    {/* Category Selector */}
                    <div className="flex gap-2 overflow-x-auto no-scrollbar">
                        {categories.map((cat) => (
                            <button
                                key={cat}
                                onClick={() => setActiveCategory(cat)}
                                className={`px-5 py-2 rounded-full text-sm font-bold whitespace-nowrap transition border ${activeCategory === cat
                                    ? "bg-sky-500 text-white border-sky-500"
                                    : "bg-white text-gray-600 border-sky-100 hover:border-sky-300"
                                    }`}
                            >
                                {cat}
                            </button>
                        ))}
                    </div>
                </div>

                {/* Product List Grid */}
                <div className="grid grid-cols-2 gap-4">
                    {filteredProducts.length === 0 ? (
                        <div className="col-span-2 text-center py-20 bg-white rounded-3xl border border-sky-100">
                            <Store size={48} className="mx-auto text-sky-100 mb-4" />
                            <p className="text-gray-400 font-medium whitespace-nowrap">Menu tidak ditemukan</p>
                        </div>
                    ) : (
                        filteredProducts.map((product: any) => (
                            <div
                                key={product.id}
                                className="bg-white rounded-3xl border border-sky-100 overflow-hidden hover:border-sky-300 transition group flex flex-col"
                            >
                                <div className="aspect-square bg-sky-50/50 relative border-b border-sky-50">
                                    {product.image_url ? (
                                        <img
                                            src={product.image_url}
                                            alt={product.name}
                                            className="w-full h-full object-cover transition duration-300 group-hover:scale-105"
                                        />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center text-sky-200">
                                            <Store size={40} />
                                        </div>
                                    )}
                                </div>
                                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                                    <div>
                                        <h3 className="font-bold text-gray-900 text-sm leading-tight line-clamp-2 min-h-[2.5rem]">
                                            {product.name}
                                        </h3>
                                        <p className="text-sky-600 font-black mt-1 text-sm">
                                            Rp {product.price.toLocaleString()}
                                        </p>
                                    </div>
                                    <button
                                        onClick={() => addToCart(product)}
                                        className="w-full bg-sky-50 hover:bg-sky-500 hover:text-white text-sky-600 text-xs py-2.5 rounded-2xl font-black transition flex items-center justify-center gap-1.5 border border-sky-100"
                                    >
                                        <Plus size={14} />
                                        Tambah
                                    </button>
                                </div>
                            </div>
                        ))
                    )}
                </div>

                {products.length === 0 && (
                    <div className="text-center py-16 bg-white rounded-3xl border border-sky-100 mt-4">
                        <Store size={48} className="mx-auto text-sky-200 mb-4" />
                        <p className="text-gray-500 font-medium">Belum ada menu tersedia.</p>
                        <p className="text-gray-400 text-sm mt-1">Nantikan hidangan lezat segera!</p>
                    </div>
                )}
            </main>

            {/* Persistent Bottom Cart Bar */}
            {cart.length > 0 && (
                <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-sky-100 p-4 z-20">
                    <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-sky-500 font-black uppercase tracking-widest">{cart.reduce((s, i) => s + i.qty, 0)} item terpilih</span>
                            <span className="text-xl font-black text-gray-900">Rp {total.toLocaleString()}</span>
                        </div>
                        <button
                            onClick={() => setShowForm(true)}
                            className="bg-sky-500 hover:bg-sky-600 text-white px-8 py-3 rounded-2xl font-black transition-all flex items-center gap-2 uppercase tracking-widest text-xs"
                        >
                            Checkout
                            <ShoppingCart size={16} />
                        </button>
                    </div>
                </div>
            )}

            {/* Modal: Customer Info Form */}
            {showForm && (
                <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-end sm:items-center justify-center p-0 sm:p-4">
                    <div className="bg-white rounded-t-3xl sm:rounded-3xl w-full max-w-md p-6 space-y-6">
                        <div>
                            <h2 className="text-xl font-bold text-gray-900">Detail Pemesan</h2>
                            <p className="text-sm text-gray-500 mt-1">Isi data kamu sebelum melanjutkan pembayaran</p>
                        </div>

                        {/* Nama */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nama <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <User size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Masukkan nama kamu"
                                    value={customerName}
                                    onChange={(e) => setCustomerName(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-400"
                                />
                            </div>
                        </div>

                        {/* Nomor HP */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                Nomor HP <span className="text-gray-400">(opsional)</span>
                            </label>
                            <div className="relative">
                                <Phone size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                                <input
                                    type="tel"
                                    placeholder="08xxxxxxxxxx"
                                    value={customerPhone}
                                    onChange={(e) => setCustomerPhone(e.target.value)}
                                    className="w-full pl-9 pr-4 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-sky-300 focus:border-sky-400"
                                />
                            </div>
                        </div>

                        {/* Ringkasan */}
                        <div className="bg-sky-50 rounded-xl p-4 flex justify-between items-center">
                            <span className="text-sm text-gray-600">Total Pembayaran</span>
                            <span className="text-lg font-bold text-sky-600">Rp {total.toLocaleString()}</span>
                        </div>

                        {/* Buttons */}
                        <div className="flex gap-3">
                            <button
                                onClick={() => { setShowForm(false); setShowCart(true) }}
                                className="flex-1 border border-gray-200 text-gray-600 px-4 py-2.5 rounded-xl font-medium hover:bg-gray-50 transition text-sm"
                            >
                                Kembali
                            </button>
                            <button
                                onClick={handleCheckout}
                                disabled={checkoutLoading}
                                className="w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-70 text-white py-4 rounded-2xl font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
                            >
                                {checkoutLoading ? (
                                    <><Loader2 size={16} className="animate-spin" /> Memproses...</>
                                ) : (
                                    "Bayar Sekarang"
                                )}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
