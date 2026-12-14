/* ------------------------------------------------------------------
   EDIT THIS FILE. Everything personal lives here.
   The Supabase anon key is a public key by design: your data is
   protected by the Row Level Security rules in supabase/schema.sql.
------------------------------------------------------------------- */
window.WEDDING = {
  bride: "Bride",                       // e.g. "Anindya"
  groom: "Groom",                       // e.g. "Raka"

  // ISO date with timezone. Yogyakarta / Jakarta = +07:00
  weddingDate: "2027-06-20T08:00:00+07:00",
  timeZone: "Asia/Jakarta",
  locale: "en-GB",                      // date format; use "id-ID" for Indonesian dates

  akad: {
    title: "Akad Nikah",
    time: "08:00 – 10:00 WIB",
    venue: "Venue name",
    address: "Street address, City",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Yogyakarta"
  },
  reception: {
    title: "Reception",
    time: "11:00 – 14:00 WIB",
    venue: "Venue name",
    address: "Street address, City",
    mapUrl: "https://www.google.com/maps/search/?api=1&query=Yogyakarta"
  },

  supabase: {
    url: "https://fqlmwbglvkaphhqgzxjr.supabase.co",
    anonKey: "sb_publishable_jw-tzbnN6loy-rfKpiYEaQ_0lo3c1d3"
  }
};
