import { NextResponse } from "next/server"
import { createClient } from "@supabase/supabase-js"

const supabaseAdmin = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY!
)

export async function POST(req: Request) {
    const body = await req.json()
    const { email, password, role, merchant_id } = body

    if (!email || !password || !role) {
        return NextResponse.json(
            { error: "Data tidak lengkap" },
            { status: 400 }
        )
    }

    // 1️⃣ Create Auth User
    const { data: authUser, error: authError } =
        await supabaseAdmin.auth.admin.createUser({
            email,
            password,
            email_confirm: true,
        })

    if (authError) {
        return NextResponse.json(
            { error: authError.message },
            { status: 400 }
        )
    }

    // 2️⃣ Insert ke tabel users
    const { error: userError } =
        await supabaseAdmin.from("users").insert([
            {
                id: authUser.user.id,
                merchant_id,
                role,
            },
        ])

    if (userError) {
        return NextResponse.json(
            { error: userError.message },
            { status: 400 }
        )
    }

    return NextResponse.json({ success: true })
}