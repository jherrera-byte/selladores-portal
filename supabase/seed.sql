-- Selladores Cobian — demo seed.
-- Run AFTER 0001_init.sql, and AFTER creating the admin auth user.
--
-- Replace ADMIN_USER_ID with the uuid of the auth user you created in the
-- Supabase dashboard (Authentication → Users → Add user → save the id).
-- The README explains this in more detail.

do $$
declare
  v_admin_user_id uuid := '4a905da8-e772-447c-bad8-8e80c8af5c0c';
  v_org_id        uuid := gen_random_uuid();
  v_p1_id         uuid := gen_random_uuid();
  v_p2_id         uuid := gen_random_uuid();
  v_z1 uuid := gen_random_uuid();
  v_z2 uuid := gen_random_uuid();
  v_z3 uuid := gen_random_uuid();
  v_z4 uuid := gen_random_uuid();
  v_z5 uuid := gen_random_uuid();
  v_z6 uuid := gen_random_uuid();
  v_z7 uuid := gen_random_uuid();
  v_i1 uuid := gen_random_uuid();
  v_i2 uuid := gen_random_uuid();
  v_i3 uuid := gen_random_uuid();
  v_i4 uuid := gen_random_uuid();
  v_i5 uuid := gen_random_uuid();
begin
  -- Organization
  insert into public.organizations (id, name)
  values (v_org_id, 'Four Seasons Caribbean');

  -- Profile for the existing auth user
  insert into public.profiles (id, organization_id, full_name, role)
  values (v_admin_user_id, v_org_id, 'Javier Herrera', 'admin')
  on conflict (id) do update
    set organization_id = excluded.organization_id,
        full_name = excluded.full_name,
        role = excluded.role;

  -- Property 1: Tropicalia Miches (Four Seasons, RD)
  insert into public.properties (id, organization_id, name, brand, address, city, country)
  values (v_p1_id, v_org_id,
          'Tropicalia Miches',
          'Four Seasons',
          'Playa Esmeralda',
          'Miches',
          'República Dominicana');

  insert into public.roof_zones
    (id, property_id, name, area_sqm, system_manufacturer, system_product, system_category, install_date, warranty_years, notes)
  values
    (v_z1, v_p1_id, 'Cimentación bajo nivel', 5000, 'Sika', 'SikaProof A+12',
     'Membrana auto-adherida', '2026-03-15', 10,
     'Sistema continuo bajo losa de cimentación.'),
    (v_z2, v_p1_id, 'Cubierta Amenity', 2800, 'Sika', 'Sikalastic 624',
     'Membrana líquida poliuretánica', '2026-04-01', 10, null),
    (v_z3, v_p1_id, 'Áreas de duchas', 1200, 'Sika', 'SikaTile 100 MG',
     'Mortero impermeabilizante para áreas húmedas', '2026-04-15', 5, null),
    (v_z4, v_p1_id, 'Jardineras', 1500, 'Sika', 'Sikalastic 624 + GRS Drainage Mat',
     'Membrana líquida + manto drenante', '2026-04-20', 10,
     'Incluye manto drenante GRS bajo sustrato.'),
    (v_z5, v_p1_id, 'Pretiles y cisterna', 800, 'Sika', 'SikaTop 107',
     'Mortero cementoso impermeabilizante', '2026-05-01', 5, null);

  -- Property 2: Mandarin Oriental Grand Cayman
  insert into public.properties (id, organization_id, name, brand, address, city, country)
  values (v_p2_id, v_org_id,
          'Mandarin Oriental Grand Cayman',
          'Mandarin Oriental',
          'Seven Mile Beach',
          'Grand Cayman',
          'Islas Caimán');

  insert into public.roof_zones
    (id, property_id, name, area_sqm, system_manufacturer, system_product, system_category, install_date, warranty_years, notes)
  values
    (v_z6, v_p2_id, 'Cubierta principal', 3500, 'Sika', 'Sikalastic 624',
     'Membrana líquida poliuretánica', '2025-11-10', 10, null),
    (v_z7, v_p2_id, 'Cimentación bajo nivel', 2200, 'Sika', 'SikaProof A+12',
     'Membrana auto-adherida', '2025-10-15', 10, null);

  -- Inspections
  insert into public.inspections (id, roof_zone_id, inspection_date, inspector_name, summary)
  values
    (v_i1, v_z2, '2026-08-10', 'Carlos Méndez',
     'Inspección de rutina a los 4 meses de la instalación. Membrana en excelente estado. Se recomienda revisión semestral durante el primer año.'),
    (v_i2, v_z1, '2026-09-22', 'Carlos Méndez',
     'Verificación de membrana bajo losa antes del relleno final. Sin observaciones. Sistema sellado correctamente en juntas de construcción.'),
    (v_i3, v_z4, '2026-10-05', 'Luz Rivera',
     'Revisión de jardineras tras temporada de lluvias. Se detectó acumulación menor en dren norte; limpieza ya ejecutada por el equipo local.'),
    (v_i4, v_z6, '2026-02-18', 'Carlos Méndez',
     'Inspección posterior a tormenta tropical. Membrana íntegra. Se recomienda re-sellado puntual en penetración HVAC zona noreste.'),
    (v_i5, v_z7, '2026-01-12', 'Luz Rivera',
     'Revisión rutinaria primer trimestre. Sin observaciones. Documentación fotográfica archivada.');

  -- Tickets (created_by points to the admin profile)
  insert into public.tickets
    (organization_id, property_id, roof_zone_id, title, description, priority, status, created_by, created_at)
  values
    (v_org_id, v_p1_id, v_z2,
     'Filtración leve en cubierta amenity',
     'Se observa humedad puntual en la losa interior tras lluvias recientes. Solicitamos inspección y diagnóstico.',
     'alta', 'abierto', v_admin_user_id, now() - interval '3 days'),
    (v_org_id, v_p1_id, v_z3,
     'Mantenimiento preventivo de áreas de duchas',
     'Programar revisión preventiva del sellado en áreas de duchas del spa, en horario de baja ocupación.',
     'media', 'programado', v_admin_user_id, now() - interval '10 days'),
    (v_org_id, v_p2_id, v_z6,
     'Re-sellado en penetraciones HVAC',
     'Según inspección previa, se requiere re-sellado puntual en penetraciones HVAC del sector noreste.',
     'media', 'en_progreso', v_admin_user_id, now() - interval '20 days'),
    (v_org_id, v_p2_id, null,
     'Consulta sobre extensión de garantía',
     'Quisiéramos evaluar la posibilidad de extender garantía a 15 años en cubierta principal. Favor enviar propuesta.',
     'baja', 'cerrado', v_admin_user_id, now() - interval '45 days');

  -- Close out the closed ticket cleanly
  update public.tickets
    set closed_at = now() - interval '30 days',
        resolution_notes = 'Se envió propuesta comercial de extensión de garantía el 12/04/2026. Cliente revisará internamente.'
    where status = 'cerrado'
      and organization_id = v_org_id;
end $$;
