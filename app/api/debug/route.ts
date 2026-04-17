import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function GET() {
    try {
        const supabase = createClient(
            process.env.NEXT_PUBLIC_SUPABASE_URL!,
            process.env.SUPABASE_SERVICE_ROLE_KEY!
        );
        const { data: merchants, error: merchantError } = await supabase.from("merchants").select("*");
        const { data: users, error: userError } = await supabase.from("users").select("*");

        return NextResponse.json({
            merchants, users, merchantError, userError
        });
    } catch (e: any) {
        return NextResponse.json({ error: e.message });
    }
}
