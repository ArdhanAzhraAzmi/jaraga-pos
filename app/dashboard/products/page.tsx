"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { Pencil, Trash2, UploadCloud, Plus, X, Package } from "lucide-react"
import SmartImage from "@/components/SmartImage"
import imageCompression from "browser-image-compression"

export default function ProductsPage() {
    const [products, setProducts] = useState<any[]>([])
    const [merchantId, setMerchantId] = useState<string | null>(null)

    const [name, setName] = useState("")
    const [price, setPrice] = useState("")
    const [imageFile, setImageFile] = useState<File | null>(null)
    const [preview, setPreview] = useState<string | null>(null)
    const [category, setCategory] = useState("")
    const [loading, setLoading] = useState(false)

    const [editingProduct, setEditingProduct] = useState<any>(null)
    const [editName, setEditName] = useState("")
    const [editPrice, setEditPrice] = useState("")
    const [editImageFile, setEditImageFile] = useState<File | null>(null)
    const [editCategory, setEditCategory] = useState("")
    const [editPreview, setEditPreview] = useState<string | null>(null)

    // ================= FETCH =================
    const fetchProducts = async () => {
        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) return

        const { data: user } = await supabase
            .from("users")
            .select("merchant_id")
            .eq("id", userData.user.id)
            .single()

        if (!user) return

        setMerchantId(user.merchant_id)

        const { data } = await supabase
            .from("products")
            .select("*")
            .eq("merchant_id", user.merchant_id)

        if (data) setProducts(data)
    }

    // ================= IMAGE PROCESS =================
    const processImage = async (file: File) => {
        const options = {
            maxSizeMB: 0.5,
            maxWidthOrHeight: 800,
            useWebWorker: true,
        }

        const compressedFile = await imageCompression(file, options)
        return compressedFile
    }

    const uploadImage = async (file: File) => {
        const processed = await processImage(file)

        const fileName = `${Date.now()}-${processed.name}`

        const { error } = await supabase.storage
            .from("product-images")
            .upload(fileName, processed)

        if (error) {
            alert(error.message)
            return null
        }

        const publicUrl = supabase.storage
            .from("product-images")
            .getPublicUrl(fileName).data.publicUrl

        return publicUrl
    }

    const deleteOldImage = async (url: string) => {
        const path = url.split("/product-images/")[1]
        if (!path) return

        await supabase.storage.from("product-images").remove([path])
    }

    // ================= ADD =================
    const addProduct = async () => {
        if (!merchantId) return

        if (!name || !price) {
            alert("Nama dan harga wajib diisi")
            return
        }

        setLoading(true)

        try {
            // 🔥 1. Ambil subscription plan
            const { data: merchant } = await supabase
                .from("merchants")
                .select("subscription_plan")
                .eq("id", merchantId)
                .single()

            if (!merchant) {
                setLoading(false)
                return
            }

            // 🔥 2. Hitung jumlah produk
            const { count } = await supabase
                .from("products")
                .select("*", { count: "exact", head: true })
                .eq("merchant_id", merchantId)

            if (
                merchant.subscription_plan === "basic" &&
                (count ?? 0) >= 10
            ) {
                alert("Plan Basic maksimal 10 produk. Upgrade ke Pro.")
                setLoading(false)
                return
            }

            // 🔥 3. Upload image kalau ada
            let imageUrl = null

            if (imageFile) {
                imageUrl = await uploadImage(imageFile)
            }

            // 🔥 4. Insert product
            await supabase.from("products").insert([
                {
                    merchant_id: merchantId,
                    name,
                    price: Number(price),
                    category: category.trim() || "Uncategorized",
                    stock: 100,
                    image_url: imageUrl,
                },
            ])

            // 🔥 5. Reset form
            setName("")
            setPrice("")
            setImageFile(null)
            setPreview(null)

            await fetchProducts()
        } catch (err) {
            console.error(err)
            alert("Terjadi kesalahan")
        }

        setLoading(false)
    }

    // ================= DELETE =================
    const deleteProduct = async (product: any) => {
        if (!confirm("Yakin hapus produk?")) return

        if (product.image_url) {
            await deleteOldImage(product.image_url)
        }

        await supabase.from("products").delete().eq("id", product.id)
        fetchProducts()
    }

    // ================= EDIT =================
    const openEdit = (product: any) => {
        setEditingProduct(product)
        setEditName(product.name)
        setEditPrice(product.price.toString())
        setEditCategory(product.category || "")
        setEditPreview(product.image_url)
    }

    const saveEdit = async () => {
        setLoading(true)

        let imageUrl = editingProduct.image_url

        if (editImageFile) {
            if (editingProduct.image_url) {
                await deleteOldImage(editingProduct.image_url)
            }

            imageUrl = await uploadImage(editImageFile)
        }

        await supabase
            .from("products")
            .update({
                name: editName,
                price: Number(editPrice),
                category: editCategory.trim() || "Uncategorized",
                image_url: imageUrl,
            })
            .eq("id", editingProduct.id)

        setEditingProduct(null)
        setLoading(false)
        fetchProducts()
    }

    useEffect(() => {
        fetchProducts()
    }, [])

    // ================= DRAG DROP =================
    const handleDrop = (e: React.DragEvent) => {
        e.preventDefault()
        const file = e.dataTransfer.files[0]
        setImageFile(file)
        setPreview(URL.createObjectURL(file))
    }

    const clearPreview = () => {
        setImageFile(null)
        setPreview(null)
    }

    const clearEditPreview = () => {
        setEditImageFile(null)
        setEditPreview(editingProduct?.image_url || null)
    }

    return (
        <div className="space-y-8">
            {/* Header */}
            <div className="flex justify-between items-center">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                    Produk
                </h1>
            </div>

            {/* ADD FORM CARD */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6">
                <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <Plus size={20} className="text-sky-500" />
                    Tambah Produk Baru
                </h2>

                <div className="grid md:grid-cols-2 gap-6">
                    {/* Left: Input fields */}
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Nama Produk
                            </label>
                            <input
                                type="text"
                                placeholder="Contoh: Nasi Goreng"
                                value={name}
                                onChange={(e) => setName(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Harga (Rp)
                            </label>
                            <input
                                type="number"
                                placeholder="10000"
                                value={price}
                                onChange={(e) => setPrice(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Kategori
                            </label>
                            <input
                                type="text"
                                placeholder="Contoh: Makanan, Minuman, Pakaian"
                                value={category}
                                onChange={(e) => setCategory(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500 focus:border-transparent transition"
                            />
                        </div>
                    </div>

                    {/* Right: Image upload */}
                    <div>
                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                            Gambar Produk
                        </label>
                        <div
                            onDrop={handleDrop}
                            onDragOver={(e) => e.preventDefault()}
                            className="border-2 border-dashed border-sky-200 dark:border-gray-600 rounded-xl p-4 text-center cursor-pointer hover:border-sky-500 dark:hover:border-sky-400 transition group"
                        >
                            <input
                                type="file"
                                id="image-upload"
                                className="hidden"
                                accept="image/*"
                                onChange={(e) => {
                                    const file = e.target.files?.[0] || null
                                    setImageFile(file)
                                    if (file) setPreview(URL.createObjectURL(file))
                                }}
                            />
                            <label htmlFor="image-upload" className="cursor-pointer">
                                <UploadCloud className="mx-auto mb-2 text-sky-500 group-hover:scale-110 transition" size={32} />
                                <p className="text-sm text-gray-600 dark:text-gray-400">
                                    Drag & drop atau klik untuk upload
                                </p>
                                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">
                                    PNG, JPG, WEBP (max. 800px)
                                </p>
                            </label>
                        </div>

                        {/* Preview */}
                        {preview && (
                            <div className="mt-4 relative inline-block">
                                <img
                                    src={preview}
                                    alt="Preview"
                                    className="w-32 h-32 object-cover rounded-xl border-2 border-sky-200 dark:border-gray-600"
                                />
                                <button
                                    onClick={clearPreview}
                                    className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600 transition shadow-lg"
                                >
                                    <X size={14} />
                                </button>
                            </div>
                        )}
                    </div>
                </div>

                {/* Submit button */}
                <div className="mt-6 flex justify-end">
                    <button
                        onClick={addProduct}
                        disabled={loading}
                        className="bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white px-6 py-2 rounded-xl font-medium shadow-lg shadow-sky-200 dark:shadow-sky-900/30 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                        {loading ? "Mengupload..." : "Tambah Produk"}
                    </button>
                </div>
            </div>

            {/* GRID PRODUK */}
            {products.length === 0 ? (
                <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-12 text-center">
                    <Package size={48} className="mx-auto text-sky-300 dark:text-gray-600 mb-4" />
                    <h3 className="text-xl font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Belum ada produk
                    </h3>
                    <p className="text-gray-500 dark:text-gray-400">
                        Tambahkan produk pertama Anda menggunakan form di atas.
                    </p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((p) => (
                        <div
                            key={p.id}
                            className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 overflow-hidden hover:shadow-xl transition group"
                        >
                            {/* Image */}
                            <div className="aspect-square overflow-hidden bg-sky-50 dark:bg-gray-700">
                                {p.image_url ? (
                                    <SmartImage
                                        src={p.image_url}
                                        alt={p.name}
                                        className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                                    />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-sky-300 dark:text-gray-600">
                                        <Package size={48} />
                                    </div>
                                )}
                            </div>

                            {/* Content */}
                            <div className="p-4">
                                <div className="flex justify-between items-start">
                                    <div>
                                        <h3 className="font-semibold text-gray-900 dark:text-white text-lg">
                                            {p.name}
                                        </h3>
                                        <p className="text-sky-600 dark:text-sky-400 font-medium">
                                            Rp {p.price.toLocaleString()}
                                        </p>
                                        {p.category && (
                                            <span className="inline-block mt-2 px-2 py-0.5 bg-sky-50 dark:bg-sky-900/30 text-sky-600 dark:text-sky-400 text-[10px] font-bold rounded-lg uppercase tracking-wider">
                                                {p.category}
                                            </span>
                                        )}
                                    </div>
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() => openEdit(p)}
                                            className="p-2 text-gray-500 hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400 transition"
                                        >
                                            <Pencil size={18} />
                                        </button>
                                        <button
                                            onClick={() => deleteProduct(p)}
                                            className="p-2 text-gray-500 hover:text-red-600 dark:text-gray-400 dark:hover:text-red-400 transition"
                                        >
                                            <Trash2 size={18} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* EDIT MODAL SEDERHANA (bisa diganti dengan modal yang lebih baik) */}
            {editingProduct && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-2xl max-w-md w-full p-6 border border-sky-100 dark:border-gray-700">
                        <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                            Edit Produk
                        </h2>

                        <div className="space-y-4">
                            <input
                                type="text"
                                value={editName}
                                onChange={(e) => setEditName(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                                placeholder="Nama Produk"
                            />
                            <input
                                type="number"
                                value={editPrice}
                                onChange={(e) => setEditPrice(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                                placeholder="Harga"
                            />
                            <input
                                type="text"
                                value={editCategory}
                                onChange={(e) => setEditCategory(e.target.value)}
                                className="w-full px-4 py-2 rounded-xl border border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-sky-500"
                                placeholder="Kategori"
                            />

                            {/* Edit Image Upload */}
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                    Ganti Gambar (opsional)
                                </label>
                                <div className="border-2 border-dashed border-sky-200 dark:border-gray-600 rounded-xl p-3 text-center">
                                    <input
                                        type="file"
                                        id="edit-image"
                                        className="hidden"
                                        accept="image/*"
                                        onChange={(e) => {
                                            const file = e.target.files?.[0] || null
                                            setEditImageFile(file)
                                            if (file) setEditPreview(URL.createObjectURL(file))
                                        }}
                                    />
                                    <label htmlFor="edit-image" className="cursor-pointer text-sm text-sky-600 dark:text-sky-400">
                                        Klik untuk pilih gambar
                                    </label>
                                </div>

                                {editPreview && (
                                    <div className="mt-2 relative inline-block">
                                        <img
                                            src={editPreview}
                                            alt="Preview"
                                            className="w-20 h-20 object-cover rounded-lg border"
                                        />
                                        <button
                                            onClick={clearEditPreview}
                                            className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                                        >
                                            <X size={12} />
                                        </button>
                                    </div>
                                )}
                            </div>

                            <div className="flex gap-3 justify-end mt-6">
                                <button
                                    onClick={() => setEditingProduct(null)}
                                    className="px-4 py-2 border border-gray-200 dark:border-gray-600 rounded-xl text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700 transition"
                                >
                                    Batal
                                </button>
                                <button
                                    onClick={saveEdit}
                                    disabled={loading}
                                    className="bg-gradient-to-r from-sky-500 to-blue-500 hover:from-sky-600 hover:to-blue-600 text-white px-6 py-2 rounded-xl font-medium shadow-lg disabled:opacity-50"
                                >
                                    {loading ? "Menyimpan..." : "Simpan"}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}