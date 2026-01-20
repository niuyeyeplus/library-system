export type LoanStatus = 'borrowed' | 'returned'

export type BookInventory = {
  book_id: string
  title: string
  author: string | null
  isbn: string | null
  category: string | null
  publisher: string | null
  description: string | null
  total_copies: number
  borrowed_count: number
  available_copies: number
}

export type BookInsert = {
  title: string
  total_copies: number
  author?: string | null
  isbn?: string | null
  category?: string | null
  publisher?: string | null
  description?: string | null
}

export type Loan = {
  id: string
  book_id: string
  borrower: string
  borrowed_at: string
  returned_at: string | null
  status: LoanStatus
  note: string | null
}

