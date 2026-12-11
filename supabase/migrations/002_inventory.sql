begin;
create table if not exists public.inventory (
 id uuid primary key default gen_random_uuid(), barcode text not null check(barcode ~ '^[0-9]{8,14}$'), title text not null, brand text not null default '', model text not null default '', description text not null default '', category text not null default 'Other', condition text not null default 'Unverified', retail numeric(12,2) check(retail>=0), reference_image text not null default '', source text not null default 'manual', auction_id uuid unique references public.auctions, created_at timestamptz not null default now()
);
alter table public.inventory enable row level security;
drop policy if exists inventory_staff on public.inventory;
create policy inventory_staff on public.inventory for all to authenticated using(public.staff()) with check(public.staff());
revoke all on public.inventory from anon;
grant select,insert,update,delete on public.inventory to authenticated;
create or replace function public.publish_inventory(item uuid,t text,d text,c text,s numeric,i numeric,e timestamptz,p text[]) returns uuid language plpgsql security definer set search_path='' as $$
declare result uuid; existing uuid;
begin
 if not public.staff() then raise exception 'Staff only'; end if;
 select auction_id into existing from public.inventory where id=item for update;
 if not found or existing is not null then raise exception 'Inventory unavailable or already listed'; end if;
 result:=public.create_auction(t,d,c,s,i,e,p);
 update public.inventory set auction_id=result where id=item;
 return result;
end $$;
revoke execute on function public.publish_inventory(uuid,text,text,text,numeric,numeric,timestamptz,text[]) from public,anon;
grant execute on function public.publish_inventory(uuid,text,text,text,numeric,numeric,timestamptz,text[]) to authenticated;
commit;
