
/* =========================================
   NIKA MARKET — SUPABASE CONNECTION
========================================= */

const SUPABASE_URL =
  "https://mqgqghewkaeklgjyscvl.supabase.co";

const SUPABASE_PUBLISHABLE_KEY =
  "sb_publishable_hFhRhDMs6krAJTMMns37UQ_AfbkPw_3";

window.supabaseClient = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_PUBLISHABLE_KEY
);
