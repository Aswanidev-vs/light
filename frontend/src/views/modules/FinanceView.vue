<script setup lang="ts">
import { computed, ref } from 'vue'
import Icon from '../../components/common/Icon.vue'
import FinanceBarChart from '../../components/finance/FinanceBarChart.vue'
import FinancePieChart from '../../components/finance/FinancePieChart.vue'
import FinanceBudgetChart from '../../components/finance/FinanceBudgetChart.vue'
import FinanceCashflowChart from '../../components/finance/FinanceCashflowChart.vue'
import { useFinance } from '../../composables/useFinance'

type Tab = 'overview' | 'transactions' | 'budgets' | 'debts' | 'savings' | 'accounts'

const f = useFinance()
const tab = ref<Tab>('overview')
const month = ref(f.monthKey())

// Transaction form
const title = ref('')
const amount = ref<number | null>(null)
const type = ref<'income' | 'expense'>('expense')
const categoryId = ref(f.categories.value[0]?.id || 'other')
const accountId = ref('cash')
const date = ref(new Date().toISOString().slice(0, 10))
const note = ref('')
const recurring = ref(false)
const editingId = ref<string | null>(null)

// Filters
const searchQuery = ref('')
const filterType = ref<'all' | 'income' | 'expense'>('all')

// Budget form
const budgetPeriod = ref<'daily' | 'weekly' | 'monthly' | 'yearly'>('monthly')
const budgetLimit = ref<number | null>(null)
const budgetCategory = ref<string>('')
const categoryName = ref('')
const categoryColor = ref('#b2b2b2')

function addCategory() {
  f.addCategory(categoryName.value, categoryColor.value)
  categoryName.value = ''
}

// Debt form
const person = ref('')
const debtType = ref<'lent' | 'borrowed' | 'leased-out' | 'leased-in'>('lent')
const principal = ref<number | null>(null)
const debtDue = ref('')
const debtItem = ref('')
const paymentInputs = ref<Record<string, number>>({})

// Savings form
const goalName = ref('')
const goalTarget = ref<number | null>(null)

function submitTransaction() {
  const amt = Number(amount.value)
  if (editingId.value) {
    f.updateExpense(editingId.value, { title: title.value.trim(), amount: amt, type: type.value, categoryId: categoryId.value, accountId: accountId.value, date: date.value, note: note.value.trim() || undefined, recurring: recurring.value })
  } else {
    f.addExpense(title.value, amt, type.value, categoryId.value, accountId.value, date.value, note.value, recurring.value)
  }
  resetTransactionForm()
}

function resetTransactionForm() {
  editingId.value = null
  title.value = ''
  amount.value = null
  type.value = 'expense'
  categoryId.value = f.categories.value[0]?.id || 'other'
  accountId.value = 'cash'
  date.value = new Date().toISOString().slice(0, 10)
  note.value = ''
  recurring.value = false
}

function editTransaction(e: any) {
  editingId.value = e.id
  title.value = e.title
  amount.value = e.amount
  type.value = e.type
  categoryId.value = e.categoryId
  accountId.value = e.accountId
  date.value = e.date
  note.value = e.note || ''
  recurring.value = Boolean(e.recurring)
  tab.value = 'transactions'
}

const filteredTransactions = computed(() => {
  const q = searchQuery.value.trim().toLowerCase()
  return f.expenses.value.filter((e) => {
    if (filterType.value !== 'all' && e.type !== filterType.value) return false
    if (q && !`${e.title} ${e.note || ''}`.toLowerCase().includes(q)) return false
    return true
  })
})

const totalIncome = computed(() => f.expenses.value.filter(e => e.type === 'income').reduce((n, e) => n + e.amount, 0))
const totalExpense = computed(() => f.expenses.value.filter(e => e.type === 'expense').reduce((n, e) => n + e.amount, 0))
const netWorth = computed(() => totalIncome.value - totalExpense.value)

function setBudget() {
  f.setBudget(budgetPeriod.value, budgetCategory.value || null, Number(budgetLimit.value))
  budgetLimit.value = null
}

function addDebt() {
  f.addDebt(person.value, debtType.value, Number(principal.value), debtDue.value || undefined, debtItem.value || undefined)
  person.value = ''
  principal.value = null
  debtDue.value = ''
  debtItem.value = ''
}

function addSavings() {
  f.addSavings(goalName.value, Number(goalTarget.value))
  goalName.value = ''
  goalTarget.value = null
}

const monthExpenses = computed(() => f.expenses.value.filter((e) => e.date.slice(0, 7) === month.value))
const spentThisMonth = computed(() => monthExpenses.value.reduce((n, e) => n + e.amount, 0))
const overallBudget = computed(() => f.overallBudget('monthly'))
const budgetLeft = computed(() => overallBudget.value - spentThisMonth.value)
const netLent = computed(() =>
  f.debts.value.reduce((n, d) => n + (d.type === 'lent' ? 1 : -1) * (d.principal - d.paid), 0),
)
const savingsTotal = computed(() => f.savings.value.reduce((n, s) => n + s.saved, 0))

const barData = computed(() => {
  const out: { month: string; amount: number }[] = []
  const base = new Date(month.value + '-01T00:00:00')
  for (let i = 5; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1)
    const key = d.toISOString().slice(0, 7)
    out.push({ month: key, amount: f.monthTotals.value[key] || 0 })
  }
  return out
})

const cashflowData = computed(() => {
  const out: { month: string; income: number; expense: number }[] = []
  const base = new Date(month.value + '-01T00:00:00')
  for (let i = 5; i >= 0; i--) {
    const d = new Date(base.getFullYear(), base.getMonth() - i, 1)
    const key = d.toISOString().slice(0, 7)
    const rows = f.expenses.value.filter((e) => e.date.slice(0, 7) === key)
    out.push({ month: key, income: rows.filter(e => e.type === 'income').reduce((n, e) => n + e.amount, 0), expense: rows.filter(e => e.type === 'expense').reduce((n, e) => n + e.amount, 0) })
  }
  return out
})

const budgetAlerts = computed(() => {
  const key = month.value
  return f.budgets.value.filter(b => b.period === 'monthly' && b.key === key).map(b => {
    const spent = b.categoryId ? f.periodSpent('monthly', key, b.categoryId) : spentThisMonth.value
    const state = f.budgetState(spent, b.limit)
    return { ...b, spent, state, name: b.categoryId ? f.categories.value.find(c => c.id === b.categoryId)?.name || 'Category' : 'Overall' }
  }).filter(b => b.state !== 'healthy')
})

const expenseGuardrail = computed(() => {
  const amt = Number(amount.value)
  if (!title.value.trim() || !Number.isFinite(amt) || amt <= 0) return ''
  const key = month.value
  const overallLimit = overallBudget.value
  const overallSpent = spentThisMonth.value
  const overallState = overallLimit ? f.budgetState(overallSpent + amt, overallLimit) : 'healthy'
  const catBudget = f.budgets.value.find((b) => b.period === 'monthly' && b.key === key && b.categoryId === categoryId.value)
  const catState = catBudget ? f.budgetState(f.periodSpent('monthly', key, categoryId.value) + amt, catBudget.limit) : 'healthy'
  if (overallState === 'exceeded' || catState === 'exceeded') return 'This expense will exceed your budget.'
  if (overallState === 'warning' || catState === 'warning') return 'This expense will push your budget into warning.'
  return ''
})

const fileInput = ref<HTMLInputElement | null>(null)
const accountName = ref('')
const accountType = ref<'cash' | 'bank' | 'card'>('cash')

function addAccount() {
  if (!accountName.value.trim()) return
  f.accounts.value.push({ id: crypto.randomUUID(), name: accountName.value.trim(), type: accountType.value, balance: 0 })
  accountName.value = ''
}

function exportData() {
  const data = {
    categories: f.categories.value,
    expenses: f.expenses.value,
    accounts: f.accounts.value,
    budgets: f.budgets.value,
    debts: f.debts.value,
    savings: f.savings.value,
    currency: f.currency.value,
  }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = 'light-finance.json'
  a.click()
  URL.revokeObjectURL(url)
}

async function importData(event: Event) {
  const input = event.target as HTMLInputElement
  const file = input.files?.[0]
  if (!file) return
  try {
    const text = await file.text()
    const data = JSON.parse(text)
    if (Array.isArray(data.categories)) f.categories.value = data.categories
    if (Array.isArray(data.expenses)) f.expensesRaw.value = data.expenses.map((e: any) => ({ ...e }))
    if (Array.isArray(data.accounts)) f.accounts.value = data.accounts
    if (Array.isArray(data.budgets)) f.budgets.value = data.budgets
    if (Array.isArray(data.debts)) f.debts.value = data.debts
    if (Array.isArray(data.savings)) f.savings.value = data.savings
    if (typeof data.currency === 'string') f.currency.value = data.currency
  } catch {
    // ignore malformed import
  }
  input.value = ''
}

const tabs: { id: Tab; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'transactions', label: 'Transactions' },
  { id: 'budgets', label: 'Budgets' },
  { id: 'debts', label: 'Money & leases' },
  { id: 'savings', label: 'Savings' },
  { id: 'accounts', label: 'Accounts' },
]
</script>

<template>
  <div class="page">
    <div class="mx-auto flex w-full max-w-5xl flex-col gap-6">
      <div class="page-header flex-wrap">
        <div class="min-w-0">
          <h1 class="page-title">Finance</h1>
          <p class="meta mt-1">Track &amp; manage your money, locally.</p>
        </div>
        <div class="flex w-full flex-wrap items-center gap-2 sm:w-auto">
          <select v-model="f.currency.value" class="field-input num w-24 shrink-0" aria-label="Currency">
            <option value="₹">₹ INR</option>
            <option value="$">$ USD</option>
            <option value="€">€ EUR</option>
            <option value="£">£ GBP</option>
            <option value="¥">¥ JPY</option>
          </select>
          <input v-model="month" type="month" class="field-input num min-w-0 flex-1 sm:w-40 sm:flex-none" aria-label="Month" />
        </div>
      </div>

      <div class="flex flex-wrap items-center gap-2">
        <button type="button" class="btn btn-secondary text-sm" @click="exportData">Export JSON</button>
        <button type="button" class="btn btn-quiet text-sm" @click="fileInput?.click()">Import JSON</button>
        <input ref="fileInput" type="file" accept="application/json" class="sr-only" @change="importData" />
      </div>

      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div class="card p-4 motion-safe:animate-rise">
          <p class="meta">Spent this month</p>
          <p class="num mt-1 text-2xl text-content">₹{{ spentThisMonth.toFixed(2) }}</p>
        </div>
        <div class="card p-4 motion-safe:animate-rise" style="animation-delay: 60ms">
          <p class="meta">Budget remaining</p>
          <p class="num mt-1 text-2xl" :class="budgetLeft < 0 ? 'text-danger' : 'text-content'">{{ overallBudget ? '₹' + budgetLeft.toFixed(2) : '-' }}</p>
        </div>
        <div class="card p-4 motion-safe:animate-rise" style="animation-delay: 120ms">
          <p class="meta">Safe to spend today</p>
          <p class="num mt-1 text-2xl text-content">₹{{ f.safeToSpend('monthly').toFixed(2) }}</p>
          <p class="meta mt-1">{{ f.remainingDays('monthly') }} days left</p>
        </div>
        <div class="card p-4 motion-safe:animate-rise" style="animation-delay: 180ms">
          <p class="meta">Net cashflow</p>
          <p class="num mt-1 text-2xl text-content">{{ f.currency.value }}{{ netWorth.toFixed(2) }}</p>
          <p class="meta mt-1">In {{ f.currency.value }}{{ totalIncome.toFixed(0) }} · Out {{ f.currency.value }}{{ totalExpense.toFixed(0) }}</p>
        </div>
      </div>

      <div class="card p-4">
        <div class="mb-2 flex items-center justify-between">
          <h2 class="section-title">Monthly budget</h2>
          <span class="meta num">{{ spentThisMonth.toFixed(2) }} / {{ overallBudget ? overallBudget.toFixed(2) : '-' }}</span>
        </div>
        <div class="h-2 w-full overflow-hidden rounded-full bg-surface-3">
          <div
            class="h-full origin-left rounded-full transition-[transform] duration-base ease-base"
            :class="f.budgetState(spentThisMonth, overallBudget || 1) === 'exceeded' ? 'bg-danger' : f.budgetState(spentThisMonth, overallBudget || 1) === 'warning' ? 'bg-warn' : 'bg-ok'"
            :style="{ transform: `scaleX(${overallBudget ? Math.min(1, spentThisMonth / overallBudget) : 0})` }"
          />
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        <button v-for="t in tabs" :key="t.id" type="button" class="btn text-sm" :class="tab === t.id ? 'btn-primary' : 'btn-secondary'" @click="tab = t.id">
          {{ t.label }}
        </button>
      </div>

      <!-- Overview -->
      <div v-if="tab === 'overview'" class="flex flex-col gap-4">
        <div class="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <section class="card p-4">
            <h2 class="section-title mb-2">Monthly spending</h2>
            <FinanceBarChart :data="barData" />
          </section>
          <section class="card p-4">
            <h2 class="section-title mb-4">By category</h2>
            <FinancePieChart :data="f.categoryTotals(month)" />
          </section>
          <section class="card p-4">
            <h2 class="section-title mb-4">Budget vs spent</h2>
            <FinanceBudgetChart :data="f.budgets.value.filter(b => b.period === 'monthly' && b.key === month && b.categoryId).map(b => ({ name: f.categories.value.find(c => c.id === b.categoryId)?.name || 'Category', spent: f.periodSpent('monthly', month, b.categoryId), limit: b.limit }))" />
          </section>
        </div>
        <section class="card p-4">
          <h2 class="section-title mb-3">Category budgets</h2>
          <ul v-if="f.budgets.value.filter(b => b.period === 'monthly' && b.key === month && b.categoryId).length" class="flex flex-col gap-3">
            <li v-for="b in f.budgets.value.filter(b => b.period === 'monthly' && b.key === month && b.categoryId)" :key="b.id">
              <div class="mb-1 flex items-center justify-between gap-2">
                <span class="text-sm text-content">{{ f.categories.value.find(c => c.id === b.categoryId)?.name }}</span>
                <span class="meta num">{{ f.periodSpent('monthly', month, b.categoryId).toFixed(2) }} / {{ b.limit.toFixed(2) }}</span>
              </div>
              <div class="h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
                <div
                  class="h-full origin-left rounded-full transition-[transform] duration-base ease-base"
                  :class="f.budgetState(f.periodSpent('monthly', month, b.categoryId), b.limit) === 'exceeded' ? 'bg-danger' : f.budgetState(f.periodSpent('monthly', month, b.categoryId), b.limit) === 'warning' ? 'bg-warn' : 'bg-ok'"
                  :style="{ transform: `scaleX(${Math.min(1, f.periodSpent('monthly', month, b.categoryId) / b.limit)})` }"
                />
              </div>
            </li>
          </ul>
          <p v-else class="meta">No category budgets yet.</p>
        </section>

        <section v-if="budgetAlerts.length" class="card p-4">
          <h2 class="section-title mb-3">Budget alerts</h2>
          <ul class="flex flex-col gap-2">
            <li v-for="a in budgetAlerts" :key="a.id" class="flex items-center gap-2 text-sm">
              <Icon name="warning" :size="16" :class="a.state === 'exceeded' ? 'text-danger' : 'text-warn'" />
              <span class="text-content">{{ a.name }} is {{ a.state }}</span>
              <span class="meta num ml-auto">{{ a.spent.toFixed(2) }} / {{ a.limit.toFixed(2) }}</span>
            </li>
          </ul>
        </section>

        <section class="card p-4">
          <h2 class="section-title mb-4">Cashflow</h2>
          <FinanceCashflowChart :data="cashflowData" />
        </section>

        <section class="card p-4">
          <div class="mb-3 flex items-center justify-between">
            <h2 class="section-title">Recent expenses</h2>
            <button type="button" class="btn btn-quiet min-h-8 px-2 text-meta" @click="tab = 'transactions'">Manage →</button>
          </div>
          <ul v-if="monthExpenses.length" class="flex flex-col gap-2">
            <li v-for="e in monthExpenses.slice(0, 6)" :key="e.id" class="flex items-center gap-3">
              <span class="h-2.5 w-2.5 shrink-0 rounded-full" :style="{ backgroundColor: f.categories.value.find(c => c.id === e.categoryId)?.color || '#929292' }" />
              <span class="min-w-0 flex-1 truncate text-sm text-content">{{ e.title }}</span>
              <span class="meta num">{{ e.date }}</span>
              <span class="num text-sm text-content">{{ e.amount.toFixed(2) }}</span>
            </li>
          </ul>
          <p v-else class="meta">No expenses this month.</p>
        </section>
      </div>

      <div v-if="tab === 'transactions' && expenseGuardrail" class="card flex items-center gap-2 border-warn/40 p-3 text-sm text-warn">
        <Icon name="warning" :size="16" />
        <span>{{ expenseGuardrail }}</span>
      </div>

      <!-- Expenses -->
      <form v-if="tab === 'transactions'" class="card flex flex-col gap-3 p-4" @submit.prevent="submitTransaction">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="field-label" for="t-title">Title</label>
            <input id="t-title" v-model="title" class="field-input" placeholder="Salary, groceries…" />
          </div>
          <div>
            <label class="field-label" for="t-amount">Amount</label>
            <input id="t-amount" v-model.number="amount" type="number" step="0.01" class="field-input num" />
          </div>
          <div>
            <label class="field-label" for="t-type">Type</label>
            <select id="t-type" v-model="type" class="field-input">
              <option value="expense">Expense</option>
              <option value="income">Income</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="t-cat">Category</label>
            <select id="t-cat" v-model="categoryId" class="field-input">
              <option v-for="c in f.categories.value" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="t-acc">Account</label>
            <select id="t-acc" v-model="accountId" class="field-input">
              <option v-for="a in f.accounts.value" :key="a.id" :value="a.id">{{ a.name }}</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="t-date">Date</label>
            <input id="t-date" v-model="date" type="date" class="field-input" />
          </div>
          <div class="sm:col-span-2">
            <label class="field-label" for="t-note">Note</label>
            <input id="t-note" v-model="note" class="field-input" />
          </div>
          <div class="sm:col-span-2 flex items-center gap-2">
            <input id="t-recurring" v-model="recurring" type="checkbox" class="h-4 w-4 accent-accent" />
            <label for="t-recurring" class="text-sm text-content-muted">Recurring</label>
          </div>
        </div>
        <div class="flex gap-2">
          <button type="submit" class="btn btn-primary text-sm">{{ editingId ? 'Save changes' : 'Add transaction' }}</button>
          <button v-if="editingId" type="button" class="btn btn-secondary text-sm" @click="resetTransactionForm">Cancel</button>
        </div>
      </form>
      <div v-if="tab === 'transactions'" class="flex flex-wrap items-center gap-2">
        <input v-model="searchQuery" type="search" class="field-input min-w-0 flex-1" placeholder="Search transactions…" />
        <select v-model="filterType" class="field-input w-32">
          <option value="all">All</option>
          <option value="income">Income</option>
          <option value="expense">Expense</option>
        </select>
      </div>
      <ul v-if="tab === 'transactions'" class="flex flex-col gap-2">
        <li v-for="e in filteredTransactions" :key="e.id" class="card flex items-center gap-3 p-3">
          <span class="h-3 w-3 shrink-0 rounded-full" :style="{ backgroundColor: f.categories.value.find(c => c.id === e.categoryId)?.color || '#929292' }" />
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ e.title }}</p>
            <p class="meta">{{ f.categories.value.find(c => c.id === e.categoryId)?.name }} · {{ e.date }}{{ e.recurring ? ' · recurring' : '' }}</p>
          </div>
          <span class="num text-sm" :class="e.type === 'income' ? 'text-ok' : 'text-content'">{{ e.type === 'income' ? '+' : '-' }}{{ f.currency.value }}{{ e.amount.toFixed(2) }}</span>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Edit" @click="editTransaction(e)">
            <Icon name="settings" :size="16" />
          </button>
          <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="f.removeExpense(e.id)">
            <Icon name="close" :size="16" />
          </button>
        </li>
      </ul>
      <p v-if="tab === 'transactions' && !filteredTransactions.length" class="meta">No transactions match.</p>
      <!-- Budgets -->
      <form v-if="tab === 'budgets'" class="card flex flex-col gap-3 p-4" @submit.prevent="setBudget">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label class="field-label" for="b-period">Period</label>
            <select id="b-period" v-model="budgetPeriod" class="field-input">
              <option value="daily">Daily</option>
              <option value="weekly">Weekly</option>
              <option value="monthly">Monthly</option>
              <option value="yearly">Yearly</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="b-cat">Scope</label>
            <select id="b-cat" v-model="budgetCategory" class="field-input">
              <option value="">Overall</option>
              <option v-for="c in f.categories.value" :key="c.id" :value="c.id">{{ c.name }}</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="b-limit">Limit</label>
            <input id="b-limit" v-model.number="budgetLimit" type="number" step="0.01" class="field-input num" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary self-start text-sm">Set budget</button>
      </form>
      <form v-if="tab === 'budgets'" class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="addCategory">
        <div class="flex-1">
          <label class="field-label" for="c-name">New category</label>
          <input id="c-name" v-model="categoryName" class="field-input" placeholder="Shopping, Health…" />
        </div>
        <div class="sm:w-28">
          <label class="field-label" for="c-color">Color</label>
          <input id="c-color" v-model="categoryColor" type="color" class="field-input h-11" />
        </div>
        <button type="submit" class="btn btn-secondary text-sm">Add category</button>
      </form>

      <ul v-if="tab === 'budgets'" class="flex flex-col gap-2">
        <li v-for="b in f.budgets.value.filter(b => b.period === budgetPeriod && b.key === f.currentPeriodKey(budgetPeriod))" :key="b.id" class="card p-4">
          <div class="flex items-center justify-between gap-2">
            <p class="text-sm font-medium text-content">{{ b.categoryId ? f.categories.value.find(c => c.id === b.categoryId)?.name : 'Overall' }} <span class="meta">({{ b.period }})</span></p>
            <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="f.removeBudget(b.id)"><Icon name="close" :size="16" /></button>
          </div>
          <p class="meta num mt-1">{{ (b.categoryId ? f.periodSpent(b.period, b.key, b.categoryId) : f.periodSpent(b.period, b.key, null)).toFixed(2) }} / {{ b.limit.toFixed(2) }}</p>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div class="h-full origin-left rounded-full transition-[transform] duration-base ease-base" :class="f.budgetState(b.categoryId ? f.periodSpent(b.period, b.key, b.categoryId) : f.periodSpent(b.period, b.key, null), b.limit) === 'exceeded' ? 'bg-danger' : f.budgetState(b.categoryId ? f.periodSpent(b.period, b.key, b.categoryId) : f.periodSpent(b.period, b.key, null), b.limit) === 'warning' ? 'bg-warn' : 'bg-ok'" :style="{ transform: `scaleX(${Math.min(1, (b.categoryId ? f.periodSpent(b.period, b.key, b.categoryId) : f.periodSpent(b.period, b.key, null)) / b.limit)})` }" />
          </div>
        </li>
      </ul>

      <!-- Debts / leasing -->
      <form v-if="tab === 'debts'" class="card flex flex-col gap-3 p-4" @submit.prevent="addDebt">
        <div class="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label class="field-label" for="d-person">Person</label>
            <input id="d-person" v-model="person" class="field-input" placeholder="Name" />
          </div>
          <div>
            <label class="field-label" for="d-type">Type</label>
            <select id="d-type" v-model="debtType" class="field-input">
              <option value="lent">Money given (lent)</option>
              <option value="borrowed">Money received (borrowed)</option>
              <option value="leased-out">Leased out</option>
              <option value="leased-in">Leased in</option>
            </select>
          </div>
          <div>
            <label class="field-label" for="d-amount">Amount</label>
            <input id="d-amount" v-model.number="principal" type="number" step="0.01" class="field-input num" />
          </div>
          <div>
            <label class="field-label" for="d-due">Due date</label>
            <input id="d-due" v-model="debtDue" type="date" class="field-input" />
          </div>
          <div class="sm:col-span-2">
            <label class="field-label" for="d-item">Item / note</label>
            <input id="d-item" v-model="debtItem" class="field-input" placeholder="Laptop lease, cash given…" />
          </div>
        </div>
        <button type="submit" class="btn btn-primary self-start text-sm">Add</button>
      </form>
      <ul v-if="tab === 'debts'" class="flex flex-col gap-2">
        <li v-for="d in f.debts.value" :key="d.id" class="card p-4">
          <div class="flex flex-wrap items-center gap-2">
            <p class="truncate text-sm font-medium text-content">{{ d.person }}</p>
            <span class="meta">{{ d.type }}{{ d.item ? ' · ' + d.item : '' }}{{ d.dueDate ? ' · due ' + d.dueDate : '' }}</span>
            <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0 ml-auto" aria-label="Remove" @click="f.removeDebt(d.id)"><Icon name="close" :size="16" /></button>
          </div>
          <p class="meta num mt-2">{{ (d.principal - d.paid).toFixed(2) }} remaining of {{ d.principal.toFixed(2) }}</p>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div class="h-full origin-left rounded-full bg-accent transition-[transform] duration-base ease-base" :style="{ transform: `scaleX(${Math.min(1, d.paid / d.principal)})` }" />
          </div>
          <div v-if="d.paid < d.principal" class="mt-3 flex flex-wrap items-center gap-2">
            <input v-model.number="paymentInputs[d.id]" type="number" step="0.01" class="field-input num w-32" placeholder="Amount" />
            <button type="button" class="btn btn-secondary min-h-9 text-sm" @click="f.recordPayment(d.id, Number(paymentInputs[d.id]) || 0); paymentInputs[d.id] = 0">Pay</button>
            <button type="button" class="btn btn-quiet min-h-9 text-sm" @click="f.recordPayment(d.id, Math.min(10, d.principal - d.paid))">+10</button>
          </div>
        </li>
      </ul>

      <!-- Savings -->
      <form v-if="tab === 'savings'" class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="addSavings">
        <div class="flex-1">
          <label class="field-label" for="s-name">Goal</label>
          <input id="s-name" v-model="goalName" class="field-input" placeholder="Emergency fund, holiday…" />
        </div>
        <div class="sm:w-36">
          <label class="field-label" for="s-target">Target</label>
          <input id="s-target" v-model.number="goalTarget" type="number" step="0.01" class="field-input num" />
        </div>
        <button type="submit" class="btn btn-primary text-sm">Add</button>
      </form>
      <ul v-if="tab === 'savings'" class="flex flex-col gap-2">
        <li v-for="s in f.savings.value" :key="s.id" class="card p-4">
          <div class="flex items-center justify-between gap-2">
            <p class="truncate text-sm font-medium text-content">{{ s.name }}</p>
            <button type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="f.removeSavings(s.id)"><Icon name="close" :size="16" /></button>
          </div>
          <p class="meta num mt-1">{{ s.saved.toFixed(2) }} / {{ s.target.toFixed(2) }}</p>
          <div class="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-surface-3">
            <div class="h-full origin-left rounded-full bg-accent transition-[transform] duration-base ease-base" :style="{ transform: `scaleX(${Math.min(1, s.saved / s.target)})` }" />
          </div>
          <button v-if="s.saved < s.target" type="button" class="btn btn-secondary mt-3 min-h-9 text-sm" @click="f.contribute(s.id, Math.min(10, s.target - s.saved))">Add 10</button>
        </li>
      </ul>

      <!-- Accounts -->
      <form v-if="tab === 'accounts'" class="card flex flex-col gap-3 p-4 sm:flex-row sm:items-end" @submit.prevent="addAccount">
        <div class="flex-1">
          <label class="field-label" for="a-name">Account name</label>
          <input id="a-name" v-model="accountName" class="field-input" placeholder="Cash, HDFC, Card…" />
        </div>
        <div class="sm:w-36">
          <label class="field-label" for="a-type">Type</label>
          <select id="a-type" v-model="accountType" class="field-input">
            <option value="cash">Cash</option>
            <option value="bank">Bank</option>
            <option value="card">Card</option>
          </select>
        </div>
        <button type="submit" class="btn btn-primary text-sm">Add account</button>
      </form>
      <ul v-if="tab === 'accounts'" class="flex flex-col gap-2">
        <li v-for="a in f.accounts.value" :key="a.id" class="card flex items-center gap-3 p-3">
          <span class="grid h-9 w-9 place-items-center rounded-md bg-surface-2 text-content-muted"><Icon name="wallet" :size="16" /></span>
          <div class="min-w-0 flex-1">
            <p class="truncate text-sm font-medium text-content">{{ a.name }}</p>
            <p class="meta">{{ a.type }}</p>
          </div>
          <span class="num text-sm text-content">{{ f.currency.value }}{{ a.balance.toFixed(2) }}</span>
          <button v-if="!['cash','bank','card'].includes(a.id)" type="button" class="btn btn-quiet min-h-9 min-w-9 px-0" aria-label="Remove" @click="f.accounts.value = f.accounts.value.filter(x => x.id !== a.id)"><Icon name="close" :size="16" /></button>
        </li>
      </ul>

      <p v-if="tab !== 'overview'" class="meta">All finance data is stored only on this device.</p>
    </div>
  </div>
</template>
