-- Puente entre el PC de José y el admin en la nube (captación, documentos y altas).
-- Aditiva: no toca tablas existentes. Vuelta atrás: ver el bloque comentado al final.
--
-- · gh_espejo: copia de las respuestas GET de los servidores locales del PC.
-- · gh_ordenes: acciones pedidas desde el admin; el PC las ejecuta en local.
-- · gh_documentos: fichas, informes y guías generados en el PC.
-- · gh_puente_llave: huella (sha256) de la llave del programa puente del PC.
--
-- Nadie accede a las tablas directamente: solo mediante las funciones de abajo.
-- Las gh_admin_* exigen is_app_admin(); las gh_puente_* exigen la llave del PC.

create table public.gh_espejo (
  clave text primary key check (length(clave) <= 600),
  app text not null check (app in ('captacion', 'alta')),
  datos jsonb,
  codigo integer,
  pedido_en timestamptz not null default now(),
  actualizado_en timestamptz
);

create table public.gh_ordenes (
  id bigint generated always as identity primary key,
  app text not null check (app in ('captacion', 'alta')),
  ruta text not null check (ruta ~ '^/[A-Za-z0-9_/.?=&%,:-]*$' and length(ruta) <= 600),
  cuerpo jsonb,
  estado text not null default 'pendiente' check (estado in ('pendiente', 'en_curso', 'hecha', 'error')),
  codigo integer,
  resultado jsonb,
  creado_por uuid,
  creado_en timestamptz not null default now(),
  cogida_en timestamptz,
  hecho_en timestamptz
);
create index gh_ordenes_estado_idx on public.gh_ordenes (estado, id);

create table public.gh_documentos (
  ruta text primary key check (ruta ~ '^(fichas|informes|integracion|portadas)/[^\\]+$' and ruta !~ '\.\.'),
  tipo text not null,
  huella text not null,
  tamano integer not null,
  datos bytea not null,
  actualizado_en timestamptz not null default now()
);

create table public.gh_puente_llave (
  id integer primary key default 1 check (id = 1),
  huella text not null,
  visto_en timestamptz
);

alter table public.gh_espejo enable row level security;
alter table public.gh_ordenes enable row level security;
alter table public.gh_documentos enable row level security;
alter table public.gh_puente_llave enable row level security;
revoke all on public.gh_espejo, public.gh_ordenes, public.gh_documentos, public.gh_puente_llave
  from public, anon, authenticated;
grant all on public.gh_espejo, public.gh_ordenes, public.gh_documentos, public.gh_puente_llave
  to service_role;

-- ───────────── Admin (navegador con sesión de José) ─────────────

create function public.gh_admin_leer(p_app text, p_clave text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  fila public.gh_espejo;
begin
  if not public.is_app_admin() then raise exception 'ADMIN_REQUIRED'; end if;
  insert into public.gh_espejo (clave, app) values (p_app || ':' || p_clave, p_app)
  on conflict (clave) do update set pedido_en = now()
  returning * into fila;
  return jsonb_build_object('datos', fila.datos, 'codigo', fila.codigo, 'actualizado_en', fila.actualizado_en,
    'pc_visto_en', (select visto_en from public.gh_puente_llave where id = 1));
end;
$$;

create function public.gh_admin_ordenar(p_app text, p_ruta text, p_cuerpo jsonb)
returns bigint
language plpgsql
security definer
set search_path = ''
as $$
declare
  nuevo bigint;
begin
  if not public.is_app_admin() then raise exception 'ADMIN_REQUIRED'; end if;
  insert into public.gh_ordenes (app, ruta, cuerpo, creado_por)
  values (p_app, p_ruta, p_cuerpo, auth.uid())
  returning id into nuevo;
  return nuevo;
end;
$$;

create function public.gh_admin_orden(p_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_app_admin() then raise exception 'ADMIN_REQUIRED'; end if;
  return (select jsonb_build_object('estado', o.estado, 'codigo', o.codigo, 'resultado', o.resultado)
          from public.gh_ordenes o where o.id = p_id);
end;
$$;

create function public.gh_admin_documentos()
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_app_admin() then raise exception 'ADMIN_REQUIRED'; end if;
  return coalesce((select jsonb_agg(jsonb_build_object('ruta', d.ruta, 'tipo', d.tipo, 'tamano', d.tamano,
            'actualizado_en', d.actualizado_en) order by d.ruta) from public.gh_documentos d), '[]'::jsonb);
end;
$$;

create function public.gh_admin_documento(p_ruta text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_app_admin() then raise exception 'ADMIN_REQUIRED'; end if;
  return (select jsonb_build_object('tipo', d.tipo, 'b64', encode(d.datos, 'base64'))
          from public.gh_documentos d where d.ruta = p_ruta);
end;
$$;

-- ───────────── Puente (programa del PC, con su llave) ─────────────

create function public.gh_puente_ok(p_llave text)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (select 1 from public.gh_puente_llave
                 where id = 1 and huella = encode(sha256(convert_to(coalesce(p_llave, ''), 'UTF8')), 'hex'));
$$;

create function public.gh_puente_trabajo(p_llave text)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  ordenes jsonb;
begin
  if not public.gh_puente_ok(p_llave) then raise exception 'LLAVE_INVALIDA'; end if;
  update public.gh_puente_llave set visto_en = now() where id = 1;
  -- Una orden cogida que no volvió en 10 minutos no se repite sola (podría duplicar un envío).
  update public.gh_ordenes set estado = 'error', hecho_en = now(),
         resultado = jsonb_build_object('error', 'El PC no terminó esta acción. Revísala y repítela si hace falta.')
   where estado = 'en_curso' and cogida_en < now() - interval '10 minutes';
  delete from public.gh_espejo where pedido_en < now() - interval '14 days';
  with cogidas as (
    update public.gh_ordenes set estado = 'en_curso', cogida_en = now()
     where id in (select id from public.gh_ordenes where estado = 'pendiente' order by id limit 20)
    returning id, app, ruta, cuerpo
  )
  select coalesce(jsonb_agg(to_jsonb(c) order by c.id), '[]'::jsonb) into ordenes from cogidas c;
  return jsonb_build_object(
    'ordenes', ordenes,
    'claves', coalesce((select jsonb_agg(jsonb_build_object('clave', e.clave, 'app', e.app, 'falta', e.datos is null,
                 'reciente', e.pedido_en > now() - interval '2 hours', 'actualizado_en', e.actualizado_en))
               from public.gh_espejo e), '[]'::jsonb),
    'documentos', coalesce((select jsonb_object_agg(d.ruta, d.huella) from public.gh_documentos d), '{}'::jsonb));
end;
$$;

create function public.gh_puente_espejo(p_llave text, p_filas jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  n integer;
begin
  if not public.gh_puente_ok(p_llave) then raise exception 'LLAVE_INVALIDA'; end if;
  insert into public.gh_espejo (clave, app, datos, codigo, actualizado_en, pedido_en)
  select f->>'clave', f->>'app', f->'datos', (f->>'codigo')::integer, now(), now() - interval '3 hours'
    from jsonb_array_elements(p_filas) f
  on conflict (clave) do update set datos = excluded.datos, codigo = excluded.codigo, actualizado_en = now();
  get diagnostics n = row_count;
  return n;
end;
$$;

create function public.gh_puente_resultado(p_llave text, p_id bigint, p_ok boolean, p_codigo integer, p_resultado jsonb)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.gh_puente_ok(p_llave) then raise exception 'LLAVE_INVALIDA'; end if;
  update public.gh_ordenes set estado = case when p_ok then 'hecha' else 'error' end,
         codigo = p_codigo, resultado = p_resultado, hecho_en = now(),
         cuerpo = case when app = 'alta' then null else cuerpo end  -- no guardar audios
   where id = p_id and estado = 'en_curso';
end;
$$;

create function public.gh_puente_documento(p_llave text, p_ruta text, p_tipo text, p_huella text, p_b64 text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.gh_puente_ok(p_llave) then raise exception 'LLAVE_INVALIDA'; end if;
  if p_b64 is null then
    delete from public.gh_documentos where ruta = p_ruta;
    return;
  end if;
  insert into public.gh_documentos (ruta, tipo, huella, tamano, datos)
  values (p_ruta, p_tipo, p_huella, length(decode(p_b64, 'base64')), decode(p_b64, 'base64'))
  on conflict (ruta) do update set tipo = excluded.tipo, huella = excluded.huella, tamano = excluded.tamano,
         datos = excluded.datos, actualizado_en = now();
end;
$$;

revoke execute on function
  public.gh_admin_leer(text, text), public.gh_admin_ordenar(text, text, jsonb), public.gh_admin_orden(bigint),
  public.gh_admin_documentos(), public.gh_admin_documento(text),
  public.gh_puente_ok(text), public.gh_puente_trabajo(text), public.gh_puente_espejo(text, jsonb),
  public.gh_puente_resultado(text, bigint, boolean, integer, jsonb),
  public.gh_puente_documento(text, text, text, text, text)
  from public, anon, authenticated;

grant execute on function
  public.gh_admin_leer(text, text), public.gh_admin_ordenar(text, text, jsonb), public.gh_admin_orden(bigint),
  public.gh_admin_documentos(), public.gh_admin_documento(text)
  to authenticated, service_role;

-- El puente entra con la clave pública (anon) más su llave propia.
grant execute on function
  public.gh_puente_trabajo(text), public.gh_puente_espejo(text, jsonb),
  public.gh_puente_resultado(text, bigint, boolean, integer, jsonb),
  public.gh_puente_documento(text, text, text, text, text)
  to anon, service_role;

-- La llave no va aquí: se guarda su huella aparte con
--   insert into public.gh_puente_llave (huella) values ('<sha256 hex>');
--
-- Vuelta atrás:
--   drop function if exists public.gh_admin_leer(text, text), public.gh_admin_ordenar(text, text, jsonb),
--     public.gh_admin_orden(bigint), public.gh_admin_documentos(), public.gh_admin_documento(text),
--     public.gh_puente_trabajo(text), public.gh_puente_espejo(text, jsonb),
--     public.gh_puente_resultado(text, bigint, boolean, integer, jsonb),
--     public.gh_puente_documento(text, text, text, text, text), public.gh_puente_ok(text);
--   drop table if exists public.gh_espejo, public.gh_ordenes, public.gh_documentos, public.gh_puente_llave;
