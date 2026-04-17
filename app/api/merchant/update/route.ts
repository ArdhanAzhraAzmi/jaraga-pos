
import { createClient } from '@supabase/supabase-js'
import { NextResponse } from 'next/server'

export async function POST(req: Request) {
    const supabase = createClient(
        process.env.NEXT_PUBLIC_SUPABASE_URL!,
        process.env.SUPABASE_SERVICE_ROLE_KEY!
    )

    try {
        const { id, carousel_images } = await req.json()

        if (!id) return NextResponse.json({ error: "Missing ID" }, { status: 400 })

        const { data, error } = await supabase
            .from('merchants')
            .update({ carousel_images })
            .eq('id', id)
            .select()

        if (error) throw error

        return NextResponse.json({ data })
    } catch (err: any) {
        return NextResponse.json({ error: err.message }, { status: 500 })
    }
}
