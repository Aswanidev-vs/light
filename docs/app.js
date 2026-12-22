const MODULES = [
  { name: 'Overview', desc: 'Personal dashboard and recent activity.' },
  { name: 'Finance', desc: 'Expenses, budgets, debts, savings and charts.' },
  { name: 'Goals', desc: 'Habits, milestones and progress tracking.' },
  { name: 'Monitoring', desc: 'Subscriptions, renewals, deadlines and websites.' },
  { name: 'Assets', desc: 'Inventory, warranties, rentals and borrowed items.' },
  { name: 'Lifestyle', desc: 'Household management and everyday utilities.' },
  { name: 'Developer', desc: 'Encoding and formatting utilities.' },
  { name: 'Tools', desc: 'Timer, converter, password generator and quick notes.' },
  { name: 'Documents', desc: 'Document organisation and file references.' },
  { name: 'Sharing', desc: 'Private device-to-device file transfers.' },
]

const list = document.getElementById('module-list')
const filter = document.getElementById('module-filter')
const empty = document.getElementById('module-empty')

function render(query = '') {
  const q = query.trim().toLowerCase()
  const items = MODULES.filter((m) => `${m.name} ${m.desc}`.toLowerCase().includes(q))
  list.replaceChildren()
  items.forEach((m, i) => {
    const li = document.createElement('li')
    li.className = 'module-card'

    const top = document.createElement('div')
    top.className = 'module-card-top'
    const index = document.createElement('span')
    index.className = 'num'
    index.textContent = String(i + 1).padStart(2, '0')
    top.append(index)

    const h3 = document.createElement('h3')
    h3.textContent = m.name
    const p = document.createElement('p')
    p.textContent = m.desc
    li.append(top, h3, p)
    list.append(li)
  })
  empty.hidden = items.length > 0
}

filter.addEventListener('input', () => render(filter.value))
render()

const copyButton = document.getElementById('copy-build')
const copyStatus = document.getElementById('copy-status')
copyButton.addEventListener('click', async () => {
  const text = document.getElementById('build-commands').textContent
  try {
    await navigator.clipboard.writeText(text)
    copyStatus.textContent = 'Build commands copied'
  } catch {
    copyStatus.textContent = 'Clipboard unavailable; select the commands to copy'
  }
})

const links = Array.from(document.querySelectorAll('.topnav a'))
const chapters = links.map((a) => document.querySelector(a.getAttribute('href'))).filter(Boolean)
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        links.forEach((a) => a.removeAttribute('aria-current'))
        const active = links.find((a) => a.getAttribute('href') === `#${entry.target.id}`)
        active?.setAttribute('aria-current', 'true')
      }
    },
    { rootMargin: '-20% 0px -65% 0px' },
  )
  chapters.forEach((c) => observer.observe(c))
}
