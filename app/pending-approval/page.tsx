"use client"

import { Clock } from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function PendingApproval() {
    const handleLogout = async () => {
        await supabase.auth.signOut()
        window.location.href = "/"
    }

    return (
        <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900 p-6">
            <div className="bg-white dark:bg-gray-800 p-10 rounded-2xl shadow w-full max-w-md text-center space-y-6">

                <div className="flex justify-center">
                    <Clock size={48} className="text-yellow-500" />
                </div>

                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    Toko Sedang Ditinjau
                </h1>

                <p className="text-gray-600 dark:text-gray-400">
                    Toko kamu sedang dalam proses peninjauan oleh tim Jaraga.
                    Kamu akan dapat mengakses dashboard setelah disetujui.
                </p>

                <button
                    onClick={handleLogout}
                    className="bg-black text-white px-6 py-2 rounded-xl"
                >
                    Kembali ke Beranda
                </button>
            </div>
        </div>
    )
}