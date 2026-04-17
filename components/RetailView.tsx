"use client"

import { useEffect, useState, useRef } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { ShoppingCart, Plus, Minus, X, Store, User, Phone, Loader2, Package, Search, ChevronRight, CheckCircle2 } from "lucide-react"

declare global {
    interface Window {
        snap: {
            pay: (token: string, options: object) => void
        }
    }
}

interface RetailViewProps {
    merchant: any
    products: any[]
    slug: string
}

export default function RetailView({ merchant, products, slug }: RetailViewProps) {
    const router = useRouter()
    const searchParams = useSearchParams()
    const redirected = useRef(false)
    const [cart, setCart] = useState<any[]>([])
    const [showForm, setShowForm] = useState(false)
    const [customerName, setCustomerName] = useState("")
    const [customerPhone, setCustomerPhone] = useState("")
    const [checkoutLoading, setCheckoutLoading] = useState(false)
    const [searchQuery, setSearchQuery] = useState("")
    const [activeCategory, setActiveCategory] = useState("Semua")
    const [carouselIndex, setCarouselIndex] = useState(0)
    const [isSuccess, setIsSuccess] = useState(false)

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

    // Carousel auto-slide
    useEffect(() => {
        if (!merchant.carousel_images || merchant.carousel_images.length <= 1) return
        const interval = setInterval(() => {
            setCarouselIndex((prev) => (prev + 1) % merchant.carousel_images.length)
        }, 5000)
        return () => clearInterval(interval)
    }, [merchant.carousel_images])

    // Success detection from URL
    useEffect(() => {
        if (searchParams.get("success") === "true") {
            setIsSuccess(true)
        }
    }, [searchParams])

    // Success redirect
    useEffect(() => {
        if (isSuccess && !redirected.current) {
            redirected.current = true
            const timer = setTimeout(() => {
                window.location.href = `/${slug}`
            }, 3000)
            return () => clearTimeout(timer)
        }
    }, [isSuccess, slug])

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

    const total = cart.reduce((sum, item) => sum + item.price * item.qty, 0)
    const itemCount = cart.reduce((sum, item) => sum + item.qty, 0)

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

            const finish_url = `${window.location.origin}/${slug}?success=true`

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
                    setIsSuccess(true)
                },
                onPending: async () => {
                    await fetch("/api/payment-success", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ order_id }),
                    })
                    setCart([])
                    setIsSuccess(true)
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
                                Retail Partner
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

            {/* Search & Categories (Scrolls) */}
            <div className="max-w-2xl mx-auto px-4 py-4 space-y-4">
                {/* Search Bar */}
                <div className="relative group">
                    <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-sky-500 transition-colors" size={20} />
                    <input
                        type="text"
                        placeholder="Cari produk di toko ini..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full pl-12 pr-4 py-4 bg-white border border-sky-100 rounded-2xl focus:border-sky-500 transition outline-none"
                    />
                </div>

                {/* Category Selector */}
                <div className="flex gap-2 overflow-x-auto no-scrollbar">
                    {categories.map((cat) => (
                        <button
                            key={cat}
                            onClick={() => setActiveCategory(cat)}
                            className={`px-6 py-2.5 rounded-xl text-sm font-bold whitespace-nowrap transition-all border ${activeCategory === cat
                                ? "bg-sky-500 text-white border-sky-500"
                                : "bg-white text-gray-500 border-sky-100 hover:border-sky-300"
                                }`}
                        >
                            {cat}
                        </button>
                    ))}
                </div>
            </div>

            {/* Product Grid */}
            <main className="flex-1 max-w-2xl mx-auto w-full p-4">
                <div className="grid grid-cols-2 gap-4">
                    {filteredProducts.length === 0 ? (
                        <div className="col-span-2 text-center py-20 bg-white rounded-3xl border border-sky-100">
                            <Store size={48} className="mx-auto text-sky-100 mb-4" />
                            <p className="text-gray-400 font-medium whitespace-nowrap">Produk tidak ditemukan</p>
                        </div>
                    ) : (
                        filteredProducts.map((product: any) => {
                            const inCart = cart.find(item => item.id === product.id)
                            return (
                                <div
                                    key={product.id}
                                    className="bg-white rounded-3xl border border-sky-100 overflow-hidden hover:border-sky-300 transition group flex flex-col"
                                >
                                    <div className="aspect-square bg-sky-50/50 relative overflow-hidden border-b border-sky-50">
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
                                        {inCart && (
                                            <div className="absolute top-2 right-2 bg-blue-600 text-white text-[10px] font-bold px-2 py-0.5 rounded-full border border-white">
                                                {inCart.qty}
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
                                        {inCart ? (
                                            <div className="flex items-center gap-2 bg-sky-50/50 rounded-2xl p-1 border border-sky-100">
                                                <button
                                                    onClick={() => updateQty(product.id, inCart.qty - 1)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-white hover:bg-sky-100 text-gray-600 transition"
                                                >
                                                    <Minus size={14} />
                                                </button>
                                                <span className="flex-1 text-center text-sm font-black">{inCart.qty}</span>
                                                <button
                                                    onClick={() => updateQty(product.id, inCart.qty + 1)}
                                                    className="w-8 h-8 flex items-center justify-center rounded-xl bg-sky-600 text-white transition"
                                                >
                                                    <Plus size={14} />
                                                </button>
                                            </div>
                                        ) : (
                                            <button
                                                onClick={() => addToCart(product)}
                                                className="w-full mt-auto bg-sky-50 hover:bg-sky-500 hover:text-white text-sky-600 py-2.5 rounded-2xl text-xs font-black transition-all flex items-center justify-center gap-1.5 border border-sky-100"
                                            >
                                                <Plus size={14} />
                                                Tambah
                                            </button>
                                        )}
                                    </div>
                                </div>
                            )
                        })
                    )}
                </div>
            </main>

            {/* Persistent Bottom Cart Bar */}
            {itemCount > 0 && (
                <div className="fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-md border-t border-sky-100 p-4 z-20">
                    <div className="max-w-2xl mx-auto flex items-center justify-between gap-4">
                        <div className="flex flex-col">
                            <span className="text-[10px] text-sky-500 font-black uppercase tracking-widest">{itemCount} item terpilih</span>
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
                        <div className="flex justify-between items-center">
                            <div>
                                <h2 className="text-2xl font-black text-gray-900 leading-tight">Detail Pesanan</h2>
                                <p className="text-xs text-gray-400 font-bold uppercase tracking-wider mt-1">Lengkapi data pembeli</p>
                            </div>
                            <button onClick={() => setShowForm(false)} className="p-2 bg-gray-50 hover:bg-gray-100 rounded-full transition">
                                <X size={20} className="text-gray-400" />
                            </button>
                        </div>

                        <div className="space-y-4">
                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Nama Lengkap</label>
                                <div className="relative group">
                                    <User size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-sky-500 transition-colors" />
                                    <input
                                        type="text"
                                        placeholder="Masukkan namamu"
                                        value={customerName}
                                        onChange={(e) => setCustomerName(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl text-sm focus:bg-white focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition outline-none"
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest mb-2 ml-1">Nomor WhatsApp</label>
                                <div className="relative group">
                                    <Phone size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 group-focus-within:text-sky-500 transition-colors" />
                                    <input
                                        type="tel"
                                        placeholder="08xxxxxxxxxx"
                                        value={customerPhone}
                                        onChange={(e) => setCustomerPhone(e.target.value)}
                                        className="w-full pl-12 pr-4 py-3.5 bg-gray-50 border border-transparent rounded-2xl text-sm focus:bg-white focus:border-sky-500 focus:ring-4 focus:ring-sky-500/10 transition outline-none"
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="bg-sky-50/50 rounded-2xl p-5 border border-sky-100">
                            <div className="flex justify-between text-xs font-bold text-gray-500 mb-2">
                                <span>Total Item ({itemCount})</span>
                                <span>Rp {total.toLocaleString()}</span>
                            </div>
                            <div className="flex justify-between font-black text-gray-900 border-t border-sky-100 pt-3 mt-1">
                                <span className="text-sm uppercase tracking-widest">Total Bayar</span>
                                <span className="text-xl text-sky-600">Rp {total.toLocaleString()}</span>
                            </div>
                        </div>

                        <button
                            onClick={handleCheckout}
                            disabled={checkoutLoading}
                            className="w-full bg-sky-500 hover:bg-sky-600 disabled:opacity-70 text-white py-4 rounded-2xl font-black transition-all flex items-center justify-center gap-2 uppercase tracking-widest text-sm"
                        >
                            {checkoutLoading ? (
                                <><Loader2 size={20} className="animate-spin" /> Sedang proses...</>
                            ) : (
                                "Bayar Sekarang"
                            )}
                        </button>
                    </div>
                </div>
            )}
            {isSuccess && (
                <div className="fixed inset-0 bg-white/95 backdrop-blur-md z-[100] flex items-center justify-center p-6 text-center">
                    <div className="max-w-xs w-full space-y-6">
                        <div className="flex justify-center">
                            <div className="w-24 h-24 bg-sky-100 rounded-full flex items-center justify-center text-sky-500 animate-bounce">
                                <CheckCircle2 size={48} />
                            </div>
                        </div>
                        <div className="space-y-2">
                            <h2 className="text-3xl font-black text-gray-900 leading-tight">Berhasil! ✨</h2>
                            <p className="text-gray-500 font-bold">Terima kasih sudah berbelanja. Pesananmu sedang disiapkan.</p>
                        </div>
                        <div className="pt-8">
                            <div className="flex items-center justify-center gap-2 text-sky-500 font-black animate-pulse">
                                <Loader2 size={16} className="animate-spin" />
                                <span className="text-xs uppercase tracking-widest">Kembali ke Beranda...</span>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
