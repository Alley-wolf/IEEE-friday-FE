/* FRIDAY - where the public web page reads live sensor data from.
 *
 * The laptop backend pushes one row to Supabase; this page reads it.
 * Fill both values in (see DEPLOY.md), commit, and Vercel redeploys.
 *
 * Leaving them empty is safe: the page shows the labelled demo feed instead.
 *
 * This file is PUBLIC. The key below is the anon / publishable key, which can only
 * READ the friday_live table. The key that writes never leaves the laptop.
 */
window.FRIDAY_CLOUD = {
  url: "",   // e.g. "https://abcdefghijklm.supabase.co"
  key: ""    // the anon / publishable key
};
