"use client"

import Image from "next/image"
import Link from "next/link"
import { usePathname, useRouter } from "next/navigation"
import {
    LayoutDashboard,
    Package,
    Table,
    ShoppingCart,
    ChefHat,
    Users,
    LogOut,
    QrCode,
    Settings,
} from "lucide-react"
import { supabase } from "@/lib/supabase"

export default function DashboardShell({
    children,
    role,
    storeName,
    userEmail,
    businessType = "fnb",
}: {
    children: React.ReactNode
    role: string
    storeName: string
    userEmail: string
    businessType?: string
}) {
    const pathname = usePathname()
    const router = useRouter()

    const menuIcons: Record<string, React.ReactNode> = {
        Dashboard: <LayoutDashboard size={20} />,
        "QR Toko": <QrCode size={20} />,
        Products: <Package size={20} />,
        Tables: <Table size={20} />,
        Orders: <ShoppingCart size={20} />,
        Kitchen: <ChefHat size={20} />,
        Staff: <Users size={20} />,
        Settings: <Settings size={20} />,
    }

    const fullMenu = [
        { name: "Dashboard", href: "/dashboard" },
        { name: "QR Toko", href: "/dashboard/qr" },
        { name: "Products", href: "/dashboard/products" },
        { name: "Tables", href: "/dashboard/tables" },
        { name: "Orders", href: "/dashboard/orders" },
        { name: "Kitchen", href: "/dashboard/kitchen" },
        { name: "Staff", href: "/dashboard/staff" },
        { name: "Settings", href: "/dashboard/settings" },
    ].filter(item => {
        if (businessType === "retail") {
            return !["Tables", "Kitchen"].includes(item.name)
        }
        return true
    })

    const kasirMenu = [
        { name: "Products", href: "/dashboard/products" },
        { name: "Orders", href: "/dashboard/orders" },
    ]

    const kitchenMenu = [{ name: "Kitchen", href: "/dashboard/kitchen" }]

    const menu =
        role === "owner"
            ? fullMenu
            : role === "kasir"
                ? kasirMenu
                : kitchenMenu

    const handleLogout = async () => {
        await supabase.auth.signOut()
        router.push("/login")
    }

    return (
        <div className="flex min-h-screen bg-gradient-to-br from-sky-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 transition-colors duration-300">

            {/* Sidebar */}
            <aside className="w-64 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md border-r border-sky-100 dark:border-gray-700 flex flex-col sticky top-0 h-screen overflow-y-auto">

                <div className="p-6 border-b border-sky-100 dark:border-gray-700">
                    <div className="relative w-full h-12">
                        <Image
                            src="/image/jaraga.png"
                            alt="Jaraga POS"
                            fill
                            className="object-contain"
                            priority
                        />
                    </div>
                </div>

                <nav className="flex-1 px-4 py-6 space-y-1">
                    {menu.map((item) => {
                        const isActive = pathname === item.href

                        return (
                            <Link
                                key={item.href}
                                href={item.href}
                                className={`flex items-center px-4 py-3 rounded-xl transition-all duration-200 ${isActive
                                    ? "bg-gradient-to-r from-sky-500 to-blue-500 text-white"
                                    : "text-gray-700 dark:text-gray-200 hover:bg-sky-50 dark:hover:bg-gray-700/50 hover:translate-x-1"
                                    }`}
                            >
                                <span className="mr-3">
                                    {menuIcons[item.name]}
                                </span>
                                <span className="font-medium">{item.name}</span>
                            </Link>
                        )
                    })}
                </nav>

                <div className="p-4 border-t border-sky-100 dark:border-gray-700">
                    <div className="mb-3 text-sm">
                        <p className="font-medium text-gray-900 dark:text-white">
                            {storeName}
                        </p>
                        <p className="text-gray-500 dark:text-gray-400">
                            {userEmail}
                        </p>
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-xl transition"
                    >
                        <LogOut size={18} />
                        Logout
                    </button>
                </div>
            </aside>

            {/* Main */}
            <main className="flex-1 overflow-auto p-8">
                {children}
            </main>
        </div>
    )
}