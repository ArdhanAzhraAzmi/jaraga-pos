import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
    const body = await req.json()
    const { merchant_id, table_id, table_number, customer_name, cart } = body

    const total = cart.reduce(
        (sum: number, item: any) =>
            sum + item.price * item.qty,
        0
    )

    const { data: order, error } =
        await supabase.from("orders").insert([
            {
                merchant_id,
                table_id,
                table_number,
                customer_name: customer_name || "Customer",
                total_price: total,
                payment_status: "pending",
                order_status: "pending",
            },
        ]).select().single()

    if (error) {
        return NextResponse.json({ error }, { status: 400 })
    }

    const items = cart.map((item: any) => ({
        order_id: order.id,
        product_id: item.id,
        qty: item.qty,
        price: item.price,
    }))

    await supabase.from("order_items").insert(items)

    return NextResponse.json({ success: true, order_id: order.id, order_number: order.order_number, total })
}