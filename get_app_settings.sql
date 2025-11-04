\pset format unaligned
\pset fieldsep ','
\pset tuples_only on
SELECT 
  'INSERT INTO app_settings (id, app_name, tagline, contact_email, contact_phone, description, logo_url, platform_revenue_rate, updated_at) VALUES',
  '(''' || id || ''', ',
  '''' || COALESCE(app_name, 'Vestifirm') || ''', ',
  '''' || COALESCE(tagline, 'Track Your Financial Future') || ''', ',
  CASE WHEN contact_email IS NULL THEN 'NULL' ELSE '''' || contact_email || '''' END || ', ',
  CASE WHEN contact_phone IS NULL THEN 'NULL' ELSE '''' || contact_phone || '''' END || ', ',
  CASE WHEN description IS NULL THEN 'NULL' ELSE '''' || description || '''' END || ', ',
  CASE WHEN logo_url IS NULL THEN 'NULL' ELSE '''' || logo_url || '''' END || ', ',
  platform_revenue_rate::text || ', ',
  '''' || updated_at::text || ''');'
FROM app_settings;
