create or replace function public.borrow_book(
  p_book_id uuid,
  p_borrower text,
  p_note text default null
)
returns public.loans
language plpgsql
as $$
declare
  v_total integer;
  v_borrowed integer;
  v_available integer;
  v_loan public.loans;
begin
  if p_book_id is null then
    raise exception '请选择书籍';
  end if;

  if p_borrower is null or btrim(p_borrower) = '' then
    raise exception '请填写借阅人信息';
  end if;

  select total_copies
    into v_total
    from public.books
   where id = p_book_id
   for update;

  if v_total is null then
    raise exception '书籍不存在';
  end if;

  select count(*)::integer
    into v_borrowed
    from public.loans
   where book_id = p_book_id
     and status = 'borrowed';

  v_available := v_total - v_borrowed;

  if v_available <= 0 then
    raise exception '库存不足';
  end if;

  insert into public.loans (book_id, borrower, status, note)
  values (p_book_id, p_borrower, 'borrowed', p_note)
  returning * into v_loan;

  return v_loan;
end;
$$;

create or replace function public.return_loan(
  p_loan_id uuid
)
returns public.loans
language plpgsql
as $$
declare
  v_loan public.loans;
begin
  if p_loan_id is null then
    raise exception '借阅记录不存在';
  end if;

  select *
    into v_loan
    from public.loans
   where id = p_loan_id;

  if v_loan.id is null then
    raise exception '借阅记录不存在';
  end if;

  if v_loan.status <> 'borrowed' then
    raise exception '该记录已归还';
  end if;

  update public.loans
     set status = 'returned',
         returned_at = now()
   where id = p_loan_id
   returning * into v_loan;

  return v_loan;
end;
$$;

