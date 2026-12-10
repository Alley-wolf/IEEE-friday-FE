/* FRIDAY - where the public web page reads live sensor data from.
 *
 * The laptop backend pushes one row to Supabase; this page reads it.
 * Leaving these empty is safe: the page shows the labelled demo feed instead.
 *
 * This file is PUBLIC, and that is fine. The key below is the anon key, which can
 * only READ the friday_live table - INSERT, UPDATE and DELETE are revoked for it at
 * the table level, and row level security has no write policy. What writes is a
 * push token held only on the laptop, in cloud.local.ps1; it is not a Supabase key,
 * and the service_role key is never copied out of Supabase at all.
 */
window.FRIDAY_CLOUD = {
  url: "https://fbygthuxiwxpsgzvlsry.supabase.co",
  key: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImZieWd0aHV4aXd4cHNnenZsc3J5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTY5MDg4NjEsImV4cCI6MjExMjQ4NDg2MX0.nr3dSVabz-j23HAE4QeywKnj7DegFauZPN9R-nYGmX4"
};
