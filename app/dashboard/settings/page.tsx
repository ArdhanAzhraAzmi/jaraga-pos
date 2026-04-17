"use client"

import { useEffect, useState } from "react"
import { supabase } from "@/lib/supabase"
import { UploadCloud, X, Save, Image as ImageIcon, Loader2 } from "lucide-react"
import imageCompression from "browser-image-compression"
import SmartImage from "@/components/SmartImage"

export default function SettingsPage() {
    const [merchant, setMerchant] = useState<any>(null)
    const [carouselImages, setCarouselImages] = useState<string[]>([])
    const [loading, setLoading] = useState(true)
    const [updating, setUpdating] = useState(false)

    useEffect(() => {
        fetchMerchant()
    }, [])

    const fetchMerchant = async () => {
        setLoading(true)
        const { data: userData } = await supabase.auth.getUser()
        if (!userData.user) return

        const { data: user } = await supabase
            .from("users")
            .select("merchant_id")
            .eq("id", userData.user.id)
            .single()

        if (!user) return

        const { data } = await supabase
            .from("merchants")
            .select("*")
            .eq("id", user.merchant_id)
            .single()

        if (data) {
            setMerchant(data)
            setCarouselImages(data.carousel_images || [])
        }
        setLoading(false)
    }

    const processImage = async (file: File) => {
        const options = {
            maxSizeMB: 0.8,
            maxWidthOrHeight: 1200,
            useWebWorker: true,
        }
        return await imageCompression(file, options)
    }

    const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0]
        if (!file || !merchant) return

        if (carouselImages.length >= 3) {
            alert("Maksimal 3 foto carousel")
            return
        }

        setUpdating(true)
        try {
            const processed = await processImage(file)
            const fileName = `carousel-${merchant.id}-${Date.now()}.webp`

            const { error: uploadError } = await supabase.storage
                .from("product-images")
                .upload(fileName, processed)

            if (uploadError) throw uploadError

            const { data: { publicUrl } } = supabase.storage
                .from("product-images")
                .getPublicUrl(fileName)

            const newImages = [...carouselImages, publicUrl]

            const response = await fetch('/api/merchant/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: merchant.id, carousel_images: newImages })
            })

            if (!response.ok) {
                const errData = await response.json()
                throw new Error(errData.error || 'Gagal memperbarui data toko')
            }

            setCarouselImages(newImages)
        } catch (err: any) {
            alert(err.message)
        } finally {
            setUpdating(false)
        }
    }

    const removeImage = async (index: number) => {
        if (!merchant) return

        const imageToRemove = carouselImages[index]
        const path = imageToRemove.split("/product-images/")[1]

        setUpdating(true)
        try {
            if (path) {
                await supabase.storage.from("product-images").remove([path])
            }

            const newImages = carouselImages.filter((_, i) => i !== index)

            const response = await fetch('/api/merchant/update', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ id: merchant.id, carousel_images: newImages })
            })

            if (!response.ok) {
                const errData = await response.json()
                throw new Error(errData.error || 'Gagal memperbarui data toko')
            }

            setCarouselImages(newImages)
        } catch (err: any) {
            alert(err.message)
        } finally {
            setUpdating(false)
        }
    }

    if (loading) return <div className="p-8 animate-pulse text-sky-600 font-medium">Memuat pengaturan...</div>

    return (
        <div className="max-w-4xl space-y-8">
            <header>
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">Pengaturan Toko</h1>
                <p className="text-gray-500 dark:text-gray-400 mt-2">Kelola tampilan dan informasi toko Anda.</p>
            </header>

            {/* Carousel Management */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-lg border border-sky-100 dark:border-gray-700 p-6">
                <div className="flex justify-between items-center mb-6">
                    <div>
                        <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                            <ImageIcon className="text-sky-500" size={20} />
                            Hero Carousel
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Foto promosi yang muncul di bagian paling atas halaman toko (Maks. 3).</p>
                    </div>
                    {carouselImages.length < 3 && (
                        <label className={`cursor-pointer inline-flex items-center gap-2 bg-sky-500 hover:bg-sky-600 text-white px-4 py-2 rounded-xl text-sm font-medium transition shadow-lg shadow-sky-200 dark:shadow-none ${updating ? 'opacity-50 cursor-not-allowed' : ''}`}>
                            <UploadCloud size={18} />
                            Tambah Foto
                            <input type="file" className="hidden" accept="image/*" onChange={handleUpload} disabled={updating} />
                        </label>
                    )}
                </div>

                {carouselImages.length === 0 ? (
                    <div className="border-2 border-dashed border-sky-100 dark:border-gray-700 rounded-2xl p-12 text-center pointer-events-none">
                        <ImageIcon size={48} className="mx-auto text-sky-200 dark:text-gray-700 mb-4" />
                        <p className="text-gray-400">Belum ada foto carousel. Tambahkan untuk mempercantik toko Anda.</p>
                    </div>
                ) : (
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        {carouselImages.map((url, index) => (
                            <div key={index} className="relative aspect-[16/9] rounded-3xl overflow-hidden border border-sky-100 dark:border-gray-700 group">
                                <SmartImage src={url} alt={`Carousel ${index + 1}`} className="w-full h-full object-cover" />
                                <button
                                    onClick={() => removeImage(index)}
                                    disabled={updating}
                                    className="absolute top-2 right-2 p-1.5 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition shadow-lg"
                                >
                                    <X size={14} />
                                </button>
                                {updating && (
                                    <div className="absolute inset-0 bg-white/50 dark:bg-black/50 flex items-center justify-center">
                                        <Loader2 className="animate-spin text-sky-600" size={24} />
                                    </div>
                                )}
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Other settings can go here */}
            <div className="bg-sky-50 dark:bg-gray-900/30 rounded-2xl p-6 border border-sky-100 dark:border-gray-800">
                <h3 className="font-bold text-gray-900 dark:text-white mb-2 underline italic">Tips Penjualan</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">Foto carousel berkualitas tinggi dengan ukuran landscape (16:9) akan membuat toko Anda terlihat lebih profesional dan menarik minat pembeli.</p>
            </div>
        </div>
    )
}
