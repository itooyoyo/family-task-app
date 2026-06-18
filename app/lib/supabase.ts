import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://zuqgkgghwuytkhrtkfjf.supabase.co";

const supabaseKey = "sb_publishable_h2_rXhBst0O1UkI4gxdolw_-DPjncW4";

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);