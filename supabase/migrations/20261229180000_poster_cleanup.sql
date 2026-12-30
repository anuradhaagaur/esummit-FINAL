-- The admin panel deletes a poster when it is replaced or its event is deleted.
-- Storage needs both rules for a delete. Visitors read posters by public URL, which needs no rule.
create policy "Admins see posters" on storage.objects
  for select to authenticated
  using (bucket_id = 'posters' and (select public.is_admin()));

create policy "Admins delete posters" on storage.objects
  for delete to authenticated
  using (bucket_id = 'posters' and (select public.is_admin()));
