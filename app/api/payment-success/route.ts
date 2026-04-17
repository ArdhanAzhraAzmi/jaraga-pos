import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

// Dipanggil dari browser saat Midtrans onSuccess/onPending
// sebagai fallback saat webhook tidak bisa reach localhost
export async function POST(req: Request) {
    const { order_id } = await req.json()

    if (!order_id) {
        return NextResponse.json({ error: "order_id required" }, { status: 400 })
    }

    const { error } = await supabase
        .from("orders")
        .update({ payment_status: "paid" })
        .eq("id", order_id)

    if (error) {
        return NextResponse.json({ error: error.message }, { status: 400 })
    }

    return NextResponse.json({ ok: true })
}
