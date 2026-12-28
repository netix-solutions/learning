-- When charging first started. Accounts made before it stay free. Set once, the
-- first time the billing switch goes on.
alter table public.app_settings add column if not exists free_before timestamptz;
