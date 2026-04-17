import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"
import crypto from "crypto"

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
    const body = await req.json()

    const {
        order_id,
        status_code,
        gross_amount,
        signature_key,
        transaction_status,
        payment_type,
    } = body

    // Verifikasi signature dari Midtrans
    const serverKey = process.env.MIDTRANS_SERVER_KEY!
    const expectedSignature = crypto
        .createHash("sha512")
        .update(order_id + status_code + gross_amount + serverKey)
        .digest("hex")

    if (signature_key !== expectedSignature) {
        return NextResponse.json({ error: "Invalid signature" }, { status: 403 })
    }

    // Mapping transaction_status Midtrans → payment_status kita
    if (transaction_status === "settlement" || transaction_status === "capture") {
        await supabase
            .from("orders")
            .update({ payment_status: "paid" })
            .eq("id", order_id)
    } else if (
        transaction_status === "expire" ||
        transaction_status === "cancel" ||
        transaction_status === "deny"
    ) {
        await supabase
            .from("orders")
            .update({ payment_status: "cancelled" })
            .eq("id", order_id)
    }

    return NextResponse.json({ ok: true })
}
