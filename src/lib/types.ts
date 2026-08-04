export type Id = number

export type User = {
  id: Id
  username: string
  email: string
  nickname: string
  real_name: string
  phone: string
  avatar: string | null
  birthday: string | null
}

export type Family = {
  id: Id
  name: string
  description: string
  created_by: Id
  created_at: string
  updated_at: string
  member_count: number
}

export type Membership = {
  id: Id
  family: Id
  user: Id
  user_detail: User
  role: 'owner' | 'admin' | 'member' | 'viewer'
  is_active: boolean
  joined_at: string
}

export type Book = {
  id: Id
  title: string
  author: string
  isbn: string
  publisher: string
  publish_date: string | null
  category: string
  description: string
  cover: string | null
  copy_count: number
  created_at: string
  updated_at: string
}

export type BookCopy = {
  id: Id
  book: Id
  book_title: string
  family: Id
  barcode: string
  status: 'available' | 'borrowed' | 'reserved' | 'lost' | string
  location: Id | null
  notes: string
  acquired_at: string | null
  created_by: Id
  tag_names: string[]
  created_at: string
  updated_at: string
}

export type Loan = {
  id: Id
  family: Id
  copy: Id
  book_title: string
  borrower: Id
  borrower_name: string
  status: string
  is_active: boolean
  borrowed_at: string
  due_at: string
  returned_at: string | null
  renewed_count: number
  created_at: string
  updated_at: string
}

export type Reservation = {
  id: Id
  family: Id
  copy: Id
  user: Id
  status: string
  created_at: string
  updated_at: string
}

export type Notification = {
  id: Id
  family: Id
  recipient: Id
  notification_type: string
  title: string
  content: string
  data: Record<string, unknown>
  is_read: boolean
  created_at: string
  read_at: string | null
}

export type Dashboard = {
  books: {
    titles: number
    copies: number
    by_status: Record<string, number>
  }
  popular_books: Array<{ id: Id; title: string; borrow_count: number }>
}

export type AnnualReport = {
  year: number
  total_loans: number
  monthly_distribution: Array<{ month: number; count: number }>
  categories: Array<{ 'copy__book__category': string; count: number }>
}

export type Recommendation = {
  id: Id
  title: string
  author: string
  category: string
  copy_count: number
}

export type Paginated<T> = {
  count: number
  next: string | null
  previous: string | null
  results: T[]
}
