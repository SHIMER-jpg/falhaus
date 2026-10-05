-- Store the authenticated /exec URL in Vault as contact_sheets_webhook_url first.
create extension if not exists pg_net with schema extensions;
create schema if not exists private;
create or replace function private.contact_submissions_to_sheets()
returns trigger language plpgsql security definer set search_path = '' as $$
declare receiver_url text;
begin
  select decrypted_secret into receiver_url from vault.decrypted_secrets
  where name = 'contact_sheets_webhook_url' limit 1;
  if receiver_url is null then
    raise warning 'Contact Sheets webhook is not configured';
    return new;
  end if;
  perform net.http_post(
    url := receiver_url,
    body := jsonb_build_object('type', 'INSERT', 'schema', 'public',
      'table', 'contact_submissions', 'record', jsonb_build_object(
        'id', new.id, 'created_at', new.created_at, 'name', new.name,
        'email', new.email, 'phone', new.phone, 'use_case', new.use_case)),
    headers := '{"Content-Type":"application/json"}'::jsonb,
    timeout_milliseconds := 30000
  );
  return new;
exception when others then
  raise warning 'Contact Sheets webhook could not be queued; replay saved contacts';
  return new;
end;
$$;
revoke all on function private.contact_submissions_to_sheets() from public, anon, authenticated;
create trigger contact_submissions_to_sheets after insert on public.contact_submissions
for each row execute function private.contact_submissions_to_sheets();

