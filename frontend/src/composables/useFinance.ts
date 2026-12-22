import { computed } from 'vue'
import { useLocalStore } from './useLocalStore'

export interface Category { id: string; name: string; color: string }
export interface Expense { id: string; title: string; amount: number; categoryId: string; date: string; note?: string }
export interface Budget { id: string; month: string; categoryId: string | null; limit: number }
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
      categoryId: cat.id,
      date: e.date || new Date().toISOString().slice(0, 10),
    }
  })
}

let migrated = false

export function useFinance() {
  const categories = useLocalStore<Category[]>('light:finance:categories', [...DEFAULT_CATEGORIES])
  const expensesRaw = useLocalStore<any[]>('light:finance:expenses', [])
  const budgets = useLocalStore<Budget[]>('light:finance:budgets', [])
  const debts = useLocalStore<Debt[]>('light:finance:debts', [])
  const savings = useLocalStore<SavingsGoal[]>('light:finance:savings', [])

  if (!migrated) {
    expensesRaw.value = migrateExpenses(expensesRaw.value, categories.value)
    migrated = true
  }
  const expenses = computed(() => expensesRaw.value as Expense[])

  function addExpense(title: string, amount: number, categoryId: string, date: string, note?: string) {
    if (!title.trim() || !Number.isFinite(amount) || amount <= 0) return
    expensesRaw.value.unshift({
      id: crypto.randomUUID(),
      title: title.trim(),
      amount,
      categoryId,
      date: date || new Date().toISOString().slice(0, 10),
      note: note?.trim() || undefined,
    })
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

  function setBudget(month: string, categoryId: string | null, limit: number) {
    if (!Number.isFinite(limit) || limit <= 0) return
    const i = budgets.value.findIndex((b) => b.month === month && b.categoryId === categoryId)
    if (i >= 0) budgets.value[i].limit = limit
    else budgets.value.push({ id: crypto.randomUUID(), month, categoryId, limit })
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

  return {
    categories,
    expenses,
    budgets,
    debts,
    savings,
    monthKey,
    monthTotals,
    categoryTotals,
    addExpense,
    removeExpense,
    setBudget,
    removeBudget,
    addDebt,
    recordPayment,
    removeDebt,
    addSavings,
    contribute,
    removeSavings,
  }
}
