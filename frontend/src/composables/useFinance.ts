import { computed } from 'vue'
import { useLocalStore } from './useLocalStore'

export interface Category { id: string; name: string; color: string }
export interface Account { id: string; name: string; type: 'cash' | 'bank' | 'card'; balance: number }
export interface Expense { id: string; title: string; amount: number; type: 'income' | 'expense'; categoryId: string; accountId: string; date: string; note?: string; recurring?: boolean }
export interface Budget { id: string; period: 'daily' | 'weekly' | 'monthly' | 'yearly'; key: string; categoryId: string | null; limit: number }
export interface Debt { id: string; person: string; type: 'lent' | 'borrowed' | 'leased-out' | 'leased-in'; principal: number; paid: number; dueDate?: string; item?: string }
export interface SavingsGoal { id: string; name: string; target: number; saved: number; deadline?: string }

const DEFAULT_CATEGORIES: Category[] = [
  { id: 'food', name: 'Food', color: '#f2f2f2' },
  { id: 'home', name: 'Home', color: '#d2d2d2' },
  { id: 'transport', name: 'Transport', color: '#b2b2b2' },
  { id: 'bills', name: 'Bills', color: '#929292' },
  { id: 'fun', name: 'Fun', color: '#727272' },
  { id: 'other', name: 'Other', color: '#525252' },
]

function migrateExpenses(raw: any[], categories: Category[]): Expense[] {
  return raw.map((e) => {
    if (typeof e?.categoryId === 'string') return e as Expense
    const name = typeof e?.category === 'string' ? e.category : 'Other'
    let cat = categories.find((c) => c.name.toLowerCase() === name.toLowerCase())
    if (!cat) {
      cat = { id: crypto.randomUUID(), name, color: '#929292' }
      categories.push(cat)
    }
    return {
      id: e.id || crypto.randomUUID(),
      title: e.title || '',
      amount: Number(e.amount) || 0,
      type: e.type === 'income' ? 'income' : 'expense',
      categoryId: cat.id,
      accountId: typeof e.accountId === 'string' ? e.accountId : 'cash',
      date: e.date || new Date().toISOString().slice(0, 10),
      note: e.note,
      recurring: Boolean(e.recurring),
    }
  })
}

let migrated = false

export function useFinance() {
  const categories = useLocalStore<Category[]>('light:finance:categories', [...DEFAULT_CATEGORIES])
  const expensesRaw = useLocalStore<any[]>('light:finance:expenses', [])
  const budgets = useLocalStore<Budget[]>('light:finance:budgets', [])
  const debts = useLocalStore<Debt[]>('light:finance:debts', [])
  const accounts = useLocalStore<Account[]>('light:finance:accounts', [
    { id: 'cash', name: 'Cash', type: 'cash', balance: 0 },
    { id: 'bank', name: 'Bank', type: 'bank', balance: 0 },
    { id: 'card', name: 'Card', type: 'card', balance: 0 },
  ])
  const savings = useLocalStore<SavingsGoal[]>('light:finance:savings', [])
  const currency = useLocalStore<string>('light:finance:currency', '₹')

  if (!migrated) {
    expensesRaw.value = migrateExpenses(expensesRaw.value, categories.value)
    budgets.value = budgets.value.map((b: any) =>
      b && b.key ? b : { id: b.id, period: 'monthly', key: b.month, categoryId: b.categoryId, limit: b.limit },
    )
    migrated = true
  }
  const expenses = computed(() => expensesRaw.value as Expense[])

  // Post due recurring transactions once per session.
  let recurringProcessed = false
  if (!recurringProcessed) {
    recurringProcessed = true
    const monthKey = new Date().toISOString().slice(0, 7)
    const templates = expenses.value.filter((e) => e.recurring)
    for (const t of templates) {
      const exists = expenses.value.some((e) => e.id !== t.id && e.title === t.title && e.date.slice(0, 7) === monthKey)
      if (!exists) {
        expensesRaw.value.unshift({ ...t, id: crypto.randomUUID(), date: new Date().toISOString().slice(0, 10) })
      }
    }
  }

  function addExpense(title: string, amount: number, type: 'income' | 'expense', categoryId: string, accountId: string, date: string, note?: string, recurring = false) {
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0) return
    expensesRaw.value.unshift({
      id: crypto.randomUUID(),
      title: title.trim(),
      amount,
      type,
      categoryId,
      accountId: accountId || 'cash',
      date: date || new Date().toISOString().slice(0, 10),
      note: note?.trim() || undefined,
      recurring,
    })
  }

  function updateExpense(id: string, patch: Partial<Expense>) {
    const i = expensesRaw.value.findIndex((e: any) => e.id === id)
    if (i < 0) return
    expensesRaw.value[i] = { ...expensesRaw.value[i], ...patch }
  }

  function removeExpense(id: string) {
    expensesRaw.value = expensesRaw.value.filter((e) => e.id !== id)
  }

  function monthKey(date = new Date()) {
    return date.toISOString().slice(0, 7)
  }

  const monthTotals = computed(() => {
    const map: Record<string, number> = {}
    for (const e of expenses.value) {
      const m = e.date.slice(0, 7)
      map[m] = (map[m] || 0) + e.amount
    }
    return map
  })

  function categoryTotals(month: string) {
    const map: Record<string, number> = {}
    for (const e of expenses.value) {
      if (e.date.slice(0, 7) !== month) continue
      map[e.categoryId] = (map[e.categoryId] || 0) + e.amount
    }
    return categories.value
      .map((c) => ({ ...c, amount: map[c.id] || 0 }))
      .filter((c) => c.amount > 0)
      .sort((a, b) => b.amount - a.amount)
  }

  function periodKey(period: 'daily' | 'weekly' | 'monthly' | 'yearly', date = new Date()) {
    if (period === 'daily') return date.toISOString().slice(0, 10)
    if (period === 'monthly') return date.toISOString().slice(0, 7)
    if (period === 'yearly') return String(date.getFullYear())
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const day = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - day)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    const week = Math.ceil(((d.getTime() - yearStart.getTime()) / 86400000 + 1) / 7)
    return `${d.getUTCFullYear()}-W${String(week).padStart(2, '0')}`
  }

  function currentPeriodKey(period: 'daily' | 'weekly' | 'monthly' | 'yearly') {
    return periodKey(period, new Date())
  }

  function remainingDays(period: 'daily' | 'weekly' | 'monthly' | 'yearly') {
    const now = new Date()
    if (period === 'daily') return 1
    if (period === 'weekly') {
      const day = now.getDay() || 7
      return Math.max(1, 8 - day)
    }
    if (period === 'monthly') {
      const last = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate()
      return Math.max(1, last - now.getDate() + 1)
    }
    const last = new Date(now.getFullYear(), 11, 31)
    const diff = Math.ceil((last.getTime() - now.getTime()) / 86400000)
    return Math.max(1, diff + 1)
  }

  function periodSpent(period: 'daily' | 'weekly' | 'monthly' | 'yearly', key: string, categoryId: string | null = null) {
    return expenses.value.reduce((n, e) => {
      if (e.type !== 'expense') return n
      const ek = periodKey(period, new Date(e.date))
      if (ek !== key) return n
      if (categoryId && e.categoryId !== categoryId) return n
      return n + e.amount
    }, 0)
  }

  function budgetState(spent: number, limit: number): 'healthy' | 'warning' | 'exceeded' {
    if (!limit) return 'healthy'
    const ratio = spent / limit
    if (ratio >= 1) return 'exceeded'
    if (ratio >= 0.75) return 'warning'
    return 'healthy'
  }

  function setBudget(period: 'daily' | 'weekly' | 'monthly' | 'yearly', categoryId: string | null, limit: number) {
    if (!Number.isFinite(limit) || limit <= 0) return
    const key = currentPeriodKey(period)
    const i = budgets.value.findIndex((b) => b.period === period && b.key === key && b.categoryId === categoryId)
    if (i >= 0) budgets.value[i].limit = limit
    else budgets.value.push({ id: crypto.randomUUID(), period, key, categoryId, limit })
  }

  function safeToSpend(period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly') {
    const key = currentPeriodKey(period)
    const overall = budgets.value.find((b) => b.period === period && b.key === key && b.categoryId === null)
    if (!overall) return 0
    const spent = periodSpent(period, key, null)
    const remaining = Math.max(0, overall.limit - spent)
    return remaining / remainingDays(period)
  }

  function overallBudget(period: 'daily' | 'weekly' | 'monthly' | 'yearly' = 'monthly') {
    const key = currentPeriodKey(period)
    return budgets.value.find((b) => b.period === period && b.key === key && b.categoryId === null)?.limit ?? 0
  }

  function removeBudget(id: string) {
    budgets.value = budgets.value.filter((b) => b.id !== id)
  }

  function addDebt(person: string, type: 'lent' | 'borrowed' | 'leased-out' | 'leased-in', principal: number, dueDate?: string, item?: string) {
    if (!person.trim() || !Number.isFinite(principal) || principal <= 0) return
    debts.value.unshift({ id: crypto.randomUUID(), person: person.trim(), type, principal, paid: 0, dueDate, item: item?.trim() || undefined })
  }

  function recordPayment(id: string, amount: number) {
    const d = debts.value.find((x) => x.id === id)
    if (!d || !Number.isFinite(amount) || amount <= 0) return
    d.paid = Math.min(d.principal, d.paid + amount)
  }

  function removeDebt(id: string) {
    debts.value = debts.value.filter((d) => d.id !== id)
  }

  function addSavings(name: string, target: number, deadline?: string) {
    if (!name.trim() || !Number.isFinite(target) || target <= 0) return
    savings.value.unshift({ id: crypto.randomUUID(), name: name.trim(), target, saved: 0, deadline })
  }

  function contribute(id: string, amount: number) {
    const s = savings.value.find((x) => x.id === id)
    if (!s || !Number.isFinite(amount) || amount <= 0) return
    s.saved = Math.min(s.target, s.saved + amount)
  }

  function removeSavings(id: string) {
    savings.value = savings.value.filter((s) => s.id !== id)
  }

  function addCategory(name: string, color: string) {
    if (!name.trim()) return
    categories.value.push({ id: crypto.randomUUID(), name: name.trim(), color: color || '#b2b2b2' })
  }

  function removeCategory(id: string) {
    categories.value = categories.value.filter((c) => c.id !== id)
  }

  return {
    categories,
    expenses,
    expensesRaw,
    accounts,
    budgets,
    debts,
    savings,
    currency,
    monthKey,
    monthTotals,
    categoryTotals,
    addExpense,
    updateExpense,
    removeExpense,
    setBudget,
    removeBudget,
    periodKey,
    currentPeriodKey,
    remainingDays,
    periodSpent,
    budgetState,
    safeToSpend,
    overallBudget,
    addDebt,
    recordPayment,
    removeDebt,
    addSavings,
    contribute,
    removeSavings,
    addCategory,
    removeCategory,
  }
}
