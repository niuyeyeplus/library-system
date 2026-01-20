create extension if not exists pgcrypto;

create table if not exists public.books (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  author text null,
  isbn text null,
  category text null,
  publisher text null,
  description text null,
  total_copies integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint books_total_copies_non_negative check (total_copies >= 0)
);

create unique index if not exists books_isbn_unique_not_null
  on public.books (isbn)
  where isbn is not null and isbn <> '';

create table if not exists public.loans (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete restrict,
  borrower text not null,
  borrowed_at timestamptz not null default now(),
  returned_at timestamptz null,
  status text not null default 'borrowed',
  note text null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint loans_status_check check (status in ('borrowed', 'returned'))
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists set_books_updated_at on public.books;
create trigger set_books_updated_at
before update on public.books
for each row
execute function public.set_updated_at();

drop trigger if exists set_loans_updated_at on public.loans;
create trigger set_loans_updated_at
before update on public.loans
for each row
execute function public.set_updated_at();

create or replace function public.ensure_total_copies_not_below_borrowed()
returns trigger
language plpgsql
as $$
declare
  borrowed_count integer;
begin
  select count(*)::integer
    into borrowed_count
    from public.loans
   where book_id = new.id
     and status = 'borrowed';

  if new.total_copies < borrowed_count then
    raise exception '总册数不能小于当前借出数量';
  end if;

  return new;
end;
$$;

drop trigger if exists ensure_books_total_copies on public.books;
create trigger ensure_books_total_copies
before update of total_copies on public.books
for each row
execute function public.ensure_total_copies_not_below_borrowed();

