"use server"

import { createClient } from "@supabase/supabase-js"
import { revalidatePath } from "next/cache"

// Menggunakan Service Role Key untuk bypass RLS pada fungsi admin
const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function approveMerchantAction(id: string) {
    const { error } = await supabaseAdmin
        .from("merchants")
        .update({ status: "approved" })
        .eq("id", id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath("/admin")
    return { success: true }
}

export async function rejectMerchantAction(id: string) {
    const { error } = await supabaseAdmin
        .from("merchants")
        .update({ status: "rejected" })
        .eq("id", id)

    if (error) {
        throw new Error(error.message)
    }

    revalidatePath("/admin")
    return { success: true }
}
