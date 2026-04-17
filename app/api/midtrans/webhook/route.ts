
import { createClient } from "@supabase/supabase-js"
import { NextResponse } from "next/server"

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
    try {
        const body = await req.json()
        console.log("WEBHOOK RECEIVED:", body)

        const orderId = body.order_id
        const status = body.transaction_status

        // 1. Fetch order for merchant_id
        const { data: order } = await supabase
            .from("orders")
            .select("merchant_id")
            .eq("id", orderId)
            .single()

        let businessType = "fnb" // Default
        if (order?.merchant_id) {
            // 2. Fetch merchant for business_type
            const { data: merchant } = await supabase
                .from("merchants")
                .select("business_type")
                .eq("id", order.merchant_id)
                .single()

            if (merchant) businessType = merchant.business_type
        }

        console.log(`Processing ${businessType} order ${orderId} with status ${status}`)

        // 3. Update logic based on business_type
        if (status === "settlement" || status === "capture") {
            // Retail: langsung 'done', FnB: 'processing'
            const targetOrderStatus = businessType === "retail" ? "done" : "processing"

            const { error } = await supabase
                .from("orders")
                .update({
                    payment_status: "paid",
                    order_status: targetOrderStatus,
                })
                .eq("id", orderId)

            if (error) console.error("Error updating to paid:", error)
        } else if (status === "pending") {
            const { error } = await supabase
                .from("orders")
                .update({
                    payment_status: "pending",
                })
                .eq("id", orderId)

            if (error) console.error("Error updating to pending:", error)
        } else if (status === "expire" || status === "cancel" || status === "deny") {
            const { error } = await supabase
                .from("orders")
                .update({
                    payment_status: "failed",
                    order_status: "cancelled"
                })
                .eq("id", orderId)

            if (error) console.error("Error updating to failed:", error)
        }

        return new Response("OK", { status: 200 })
    } catch (err: any) {
        console.error("WEBHOOK ERROR:", err)
        return new Response("ERROR", { status: 500 })
    }
}
