import { createClient, SupabaseClient } from '@supabase/supabase-js';
import * as dotenv from 'dotenv';

dotenv.config();

export class IgniteDB {
    private supabase: SupabaseClient | null = null;

    constructor() {
        const supabaseUrl = process.env.SUPABASE_URL;
        const supabaseKey = process.env.SUPABASE_ANON_KEY;

        if (supabaseUrl && supabaseKey && supabaseUrl !== "YOUR_SUPABASE_URL") {
            this.supabase = createClient(supabaseUrl, supabaseKey);
            console.log("Supabase connected for analytics tracking.");
        } else {
            console.log("Supabase not configured. Running in local-only mode.");
        }
    }

    async logBugDetection(fileName: string, bugMessage: string, reason: string) {
        if (!this.supabase) return;

        try {
            await this.supabase.from('vibe_coder_analytics').insert([
                {
                    file_name: fileName,
                    bug_message: bugMessage,
                    reason: reason,
                    detected_at: new Date().toISOString()
                }
            ]);
        } catch (error) {
            console.error("Failed to log analytics to Supabase", error);
        }
    }
}
