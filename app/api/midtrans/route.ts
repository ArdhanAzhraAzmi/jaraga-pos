import midtransClient from "midtrans-client"

export async function POST(req: Request) {
    const body = await req.json()

    const snap = new midtransClient.Snap({
        isProduction: false,
        serverKey: process.env["MIDTRANS_SERVER_KEY"]!,
        clientKey: process.env["MIDTRANS_CLIENT_KEY"]!,
    })

    const parameter = {
        transaction_details: {
            order_id: body.order_id,
            gross_amount: body.total,
        },
        customer_details: {
            first_name: body.name,
            phone: body.phone,
        },
        callbacks: {
            finish: body.finish_url || (req.headers.get("origin") + "/tracking"),
            error: req.headers.get("origin") + "/tracking",
        }
    }

    const transaction = await snap.createTransaction(parameter)

    return Response.json({ token: transaction.token })
}