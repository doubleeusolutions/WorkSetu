export const ENV = {
  supabaseUrl: import.meta.env.VITE_SUPABASE_URL ?? '',
  supabaseAnonKey: import.meta.env.VITE_SUPABASE_ANON_KEY ?? '',
  enableDemoMode: (import.meta.env.VITE_ENABLE_DEMO_MODE ?? 'true') !== 'false',
  mapTileUrl:
    import.meta.env.VITE_MAP_TILE_URL ?? 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
  mapTileAttribution:
    import.meta.env.VITE_MAP_TILE_ATTRIBUTION ?? '&copy; OpenStreetMap contributors',
  geocodingApiUrl:
    import.meta.env.VITE_GEOCODING_API_URL ?? 'https://nominatim.openstreetmap.org',
  enableMonetization: import.meta.env.VITE_ENABLE_MONETIZATION === 'true',
  razorpayKeyId: import.meta.env.VITE_RAZORPAY_KEY_ID ?? '',
  socialWhatsapp: import.meta.env.VITE_SOCIAL_WHATSAPP_SUPPORT ?? '',
  socialFacebook: import.meta.env.VITE_SOCIAL_FACEBOOK ?? '',
  socialInstagram: import.meta.env.VITE_SOCIAL_INSTAGRAM ?? '',
  socialYoutube: import.meta.env.VITE_SOCIAL_YOUTUBE ?? '',
} as const;

export const isSupabaseConfigured = Boolean(
  ENV.supabaseUrl &&
    ENV.supabaseAnonKey &&
    !ENV.supabaseUrl.includes('your-project-ref') &&
    !ENV.supabaseAnonKey.includes('your-supabase-anon-key')
);
