create or replace view public.book_inventory as
select
  b.id as book_id,
  b.title,
  b.author,
  b.isbn,
  b.category,
  b.publisher,
  b.description,
  b.total_copies,
  coalesce(l.borrowed_count, 0) as borrowed_count,
  (b.total_copies - coalesce(l.borrowed_count, 0)) as available_copies
from public.books b
left join (
  select
    book_id,
    count(*)::integer as borrowed_count
  from public.loans
  where status = 'borrowed'
  group by book_id
) l
on l.book_id = b.id;

