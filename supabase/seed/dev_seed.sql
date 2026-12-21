-- ============================================================================
-- WorkSetu â€” Reference Catalog & Optional Development Seed Data
-- Run categories & Kerala locations in all environments; demo profiles only in dev!
-- ============================================================================

INSERT INTO public.workset_categories (slug, name_en, icon_name, sort_order) VALUES
  ('mason', 'Mason', 'BrickWall', 1),
  ('electrician', 'Electrician', 'Zap', 2),
  ('plumber', 'Plumber', 'Wrench', 3),
  ('carpenter', 'Carpenter', 'Hammer', 4),
  ('painter', 'Painter', 'PaintRoller', 5),
  ('welder', 'Welder', 'Flame', 6),
  ('construction-helper', 'Construction Helper', 'HardHat', 7),
  ('tile-worker', 'Tile Worker', 'LayoutGrid', 8),
  ('cleaner', 'Cleaner', 'Sparkles', 9),
  ('driver', 'Driver', 'Truck', 10),
  ('gardener', 'Gardener', 'Trees', 11),
  ('loading-worker', 'Loading Worker', 'Package', 12),
  ('agricultural-worker', 'Agricultural Worker', 'Wheat', 13),
  ('factory-worker', 'Factory Worker', 'Factory', 14),
  ('restaurant-worker', 'Restaurant Worker', 'Utensils', 15)
ON CONFLICT (slug) DO NOTHING;

INSERT INTO public.workset_locations (state, district, city, locality, pincode, approx_lat, approx_lng, approx_geog) VALUES
  ('Kerala', 'Palakkad', 'Pattambi', 'Pattambi Town', '679303', 10.8056, 76.1917, ST_SetSRID(ST_MakePoint(76.1917, 10.8056), 4326)::geography),
  ('Kerala', 'Palakkad', 'Koppam', 'Koppam Junction', '679307', 10.8618, 76.1837, ST_SetSRID(ST_MakePoint(76.1837, 10.8618), 4326)::geography),
  ('Kerala', 'Palakkad', 'Shoranur', 'Shoranur', '679121', 10.7615, 76.2709, ST_SetSRID(ST_MakePoint(76.2709, 10.7615), 4326)::geography),
  ('Kerala', 'Palakkad', 'Palakkad', 'Civil Station', '678001', 10.7867, 76.6548, ST_SetSRID(ST_MakePoint(76.6548, 10.7867), 4326)::geography),
  ('Kerala', 'Malappuram', 'Perinthalmanna', 'Perinthalmanna', '679322', 10.9768, 76.2254, ST_SetSRID(ST_MakePoint(76.2254, 10.9768), 4326)::geography),
  ('Kerala', 'Malappuram', 'Tirur', 'Tirur Town', '676101', 10.9166, 75.9225, ST_SetSRID(ST_MakePoint(75.9225, 10.9166), 4326)::geography),
  ('Kerala', 'Malappuram', 'Malappuram', 'Down Hill', '676519', 11.0510, 76.0711, ST_SetSRID(ST_MakePoint(76.0711, 11.0510), 4326)::geography),
  ('Kerala', 'Kozhikode', 'Kozhikode', 'Mavoor Road', '673004', 11.2588, 75.7804, ST_SetSRID(ST_MakePoint(75.7804, 11.2588), 4326)::geography),
  ('Kerala', 'Thrissur', 'Thrissur', 'Swaraj Round', '680001', 10.5276, 76.2144, ST_SetSRID(ST_MakePoint(76.2144, 10.5276), 4326)::geography),
  ('Kerala', 'Ernakulam', 'Kochi', 'Edappally', '682024', 10.0261, 76.3125, ST_SetSRID(ST_MakePoint(76.3125, 10.0261), 4326)::geography)
ON CONFLICT (state, district, city, locality) DO NOTHING;

INSERT INTO public.workset_platform_settings (key, value, description) VALUES
  ('monetization', '{"enabled": false, "featured_workers": false, "promoted_jobs": false, "subscriptions": false}'::JSONB, 'Future monetization feature flags'),
  ('otp_limits', '{"max_per_hour": 5, "cooldown_seconds": 45}'::JSONB, 'OTP rate limit configuration'),
  ('supported_languages', '["en", "ml", "hi", "bn", "or", "ta"]'::JSONB, 'Enabled UI locales')
ON CONFLICT (key) DO NOTHING;
