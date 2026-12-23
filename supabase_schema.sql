-- Run this ONCE inside Supabase SQL Editor when connecting Cloud DB at the end
create extension if not exists vector;

create table if not exists studios (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  city text,
  whatsapp text,
  instagram text,
  initials text default 'RS',
  passcode text default '1234',
  created_at timestamptz default now()
);

create table if not exists weddings (
  id text primary key,
  studio_id uuid references studios(id) on delete cascade,
  title text not null,
  event_date date,
  city text,
  family_pin text default '4582',
  watermark_enabled boolean default true,
  album_limit int default 250,
  created_at timestamptz default now()
);

create table if not exists photos (
  id text primary key,
  wedding_id text references weddings(id) on delete cascade,
  file_name text not null,
  image_url text not null,
  album_selected boolean default false,
  private_only boolean default false,
  deleted boolean default false,
  edit_tags text[] default '{}',
  edit_note text default '',
  created_at timestamptz default now()
);

create table if not exists photo_faces (
  id bigserial primary key,
  photo_id text references photos(id) on delete cascade,
  wedding_id text not null,
  embedding vector(128)
);

create table if not exists guest_leads (
  id text primary key,
  wedding_id text references weddings(id) on delete cascade,
  token text unique,
  name text not null,
  whatsapp text,
  matched_count int default 0,
  enquired_booking boolean default false,
  created_at timestamptz default now()
);
