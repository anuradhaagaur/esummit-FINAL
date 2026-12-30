-- The image behind the text at the top of an event's page. The file goes in the posters bucket.
alter table public.events add column if not exists background_url text;
