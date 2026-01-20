alter table public.books enable row level security;
alter table public.loans enable row level security;

drop policy if exists books_select_authenticated on public.books;
create policy books_select_authenticated
on public.books
for select
to authenticated
using (true);

drop policy if exists books_insert_authenticated on public.books;
create policy books_insert_authenticated
on public.books
for insert
to authenticated
with check (true);

drop policy if exists books_update_authenticated on public.books;
create policy books_update_authenticated
on public.books
for update
to authenticated
using (true)
with check (true);

drop policy if exists loans_select_authenticated on public.loans;
create policy loans_select_authenticated
on public.loans
for select
to authenticated
using (true);

drop policy if exists loans_insert_authenticated on public.loans;
create policy loans_insert_authenticated
on public.loans
for insert
to authenticated
with check (true);

drop policy if exists loans_update_authenticated on public.loans;
create policy loans_update_authenticated
on public.loans
for update
to authenticated
using (true)
with check (true);

grant usage on schema public to authenticated;
grant select, insert, update on public.books to authenticated;
grant select, insert, update on public.loans to authenticated;
grant select on public.book_inventory to authenticated;

grant execute on function public.borrow_book(uuid, text, text) to authenticated;
grant execute on function public.return_loan(uuid) to authenticated;

