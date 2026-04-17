import { redirect } from "next/navigation"
import { cookies } from "next/headers"
import { createServerClient } from "@supabase/ssr"
import DashboardShell from "@/components/DashboardShell"

export const dynamic = "force-dynamic"
export const revalidate = 0

export default async function DashboardLayout({
    children,
}: {
    children: React.ReactNode
}) {
    const cookieStore = await cookies()

    const supabase = createServerClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
        {
            cookies: {
                get(name: string) {
                    return cookieStore.get(name)?.value
                },
            },
        }
    )

    const {
        data: { user },
    } = await supabase.auth.getUser()

    if (!user) {
        redirect("/login")
    }

    const { data: userData, error: userError } = await supabase
        .from("users")
        .select("merchant_id, role")
        .eq("id", user.id)
        .maybeSingle()

    if (!userData) {
        redirect("/login")
    }

    // Arahkan superadmin langsung ke halaman /admin jika mencoba mengakses /dashboard
    if (userData.role === "superadmin") {
        redirect("/admin")
    }

    const { data: merchant, error: merchantError } = await supabase
        .from("merchants")
        .select("status, store_name, business_type")
        .eq("id", userData.merchant_id)
        .single()

    if (merchant?.status !== "approved") {
        redirect("/pending-approval")
    }

    return (
        <DashboardShell
            role={userData.role}
            storeName={merchant?.store_name}
            userEmail={user.email || ""}
            businessType={merchant?.business_type || "fnb"}
        >
            {children}
        </DashboardShell>
    )
}