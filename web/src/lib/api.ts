import { supabase } from './supabase'
import type { BookInsert, BookInventory, Loan } from './types'

export async function listInventory(params: { q?: string }) {
  let query = supabase.from('book_inventory').select('*').order('title', { ascending: true })

  const q = (params.q ?? '').trim()
  if (q) {
    const pattern = `%${q}%`
    query = query.or(`title.ilike.${pattern},author.ilike.${pattern},isbn.ilike.${pattern}`)
  }

  const { data, error } = await query
  if (error) throw error
  return data as BookInventory[]
}

export async function getInventory(bookId: string) {
  const { data, error } = await supabase.from('book_inventory').select('*').eq('book_id', bookId).single()
  if (error) throw error
  return data as BookInventory
}

export async function createBook(payload: BookInsert) {
  const { data, error } = await supabase.from('books').insert(payload).select('*').single()
  if (error) throw error
  return data as { id: string }
}

export async function updateBook(bookId: string, payload: Partial<BookInsert>) {
  const { data, error } = await supabase.from('books').update(payload).eq('id', bookId).select('*').single()
  if (error) throw error
  return data as { id: string }
}

export async function borrowBook(params: { bookId: string; borrower: string; note?: string }) {
  const { data, error } = await supabase.rpc('borrow_book', {
    p_book_id: params.bookId,
    p_borrower: params.borrower,
    p_note: params.note ?? null,
  })
  if (error) throw error
  return data as Loan
}

export async function listActiveLoans() {
  const { data, error } = await supabase
    .from('loans')
    .select('id, book_id, borrower, borrowed_at, returned_at, status, note, books(title)')
    .eq('status', 'borrowed')
    .order('borrowed_at', { ascending: false })
  if (error) throw error
  return (data as unknown) as Array<
    Loan & {
      books: Array<{ title: string }> | null
    }
  >
}

export async function returnLoan(loanId: string) {
  const { data, error } = await supabase.rpc('return_loan', { p_loan_id: loanId })
  if (error) throw error
  return data as Loan
}
