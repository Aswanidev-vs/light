const MODULES = [
  { name: 'Sharing', cat: 'core', desc: 'Private device-to-device file transfers over LAN.', keywords: 'file transfer' },
  { name: 'Finance', cat: 'personal', desc: 'Expenses, budgets, debts, savings and clean summary charts.', keywords: 'money' },
]

const STAGES = [
  {
    tag: 'STEP 01 · DISCOVERY',
    meta: 'UDP :9129',
    body: 'When Light opens, it broadcasts lightweight presence packets on the local subnet over UDP port 9129. Nearby devices appear immediately without central signaling servers or internet access.',
  },
  {
    tag: 'STEP 02 · PAIRING',
    meta: 'QR / 6-DIGIT PIN',
    body: 'For devices on separate subnets or restricted Wi-Fi networks, scan a QR code or enter a six-digit pairing code to establish a direct peer session.',
  },
  {
    tag: 'STEP 03 · TRANSFER',
    meta: 'QUIC / TCP :9120',
    body: 'Files stream directly over HTTP/3 using QUIC for low latency and high throughput, falling back seamlessly to standard TCP if the network drops UDP packets.',
  },
  {
    tag: 'STEP 04 · VERIFICATION',
    meta: 'SHA-256 STREAM',
    body: 'Every incoming file is hashed on the fly using SHA-256. The file is only moved to its final destination once the checksum matches the sender exactly.',
  },
]

const grid = document.getElementById('module-grid')
const filter = document.getElementById('module-filter')
const count = document.getElementById('module-count')
const empty = document.getElementById('module-empty')
const tabs = Array.from(document.querySelectorAll('.tab'))

let activeCat = 'all'

function renderModules() {
  const q = filter.value.trim().toLowerCase()
  const items = MODULES.filter((m) => {
    const matchCat = activeCat === 'all' || m.cat === activeCat
    const matchQuery = !q || `${m.name} ${m.desc} ${m.cat} ${m.keywords || ''}`.toLowerCase().includes(q)
    return matchCat && matchQuery
  })

  grid.replaceChildren()
  items.forEach((m, i) => {
    const card = document.createElement('article')
    card.className = 'module-card'

    const top = document.createElement('div')
    top.className = 'module-top'

    const num = document.createElement('span')
    num.className = 'module-num mono'
    num.textContent = String(i + 1).padStart(2, '0')

    const cat = document.createElement('span')
    cat.className = 'module-cat mono'
    cat.textContent = m.cat

    top.append(num, cat)

    const h3 = document.createElement('h3')
    h3.textContent = m.name

    const p = document.createElement('p')
    p.textContent = m.desc

    card.append(top, h3, p)
    grid.append(card)
  })

  count.textContent = `${items.length} / ${MODULES.length}`
  empty.hidden = items.length > 0
}

tabs.forEach((tab) => {
  tab.addEventListener('click', () => {
    activeCat = tab.dataset.cat
    tabs.forEach((t) => {
      const isActive = t === tab
      t.classList.toggle('is-active', isActive)
      t.setAttribute('aria-selected', String(isActive))
    })
    renderModules()
  })
})

filter.addEventListener('input', renderModules)
filter.addEventListener('keydown', (e) => {
  if (e.key === 'Escape') {
    filter.value = ''
    activeCat = 'all'
    tabs.forEach((t) => {
      const isAll = t.dataset.cat === 'all'
      t.classList.toggle('is-active', isAll)
      t.setAttribute('aria-selected', String(isAll))
    })
    renderModules()
    filter.blur()
  }
})

// Global "/" shortcut to jump to module search
function focusSearch() {
  document.getElementById('modules').scrollIntoView({ behavior: 'smooth', block: 'start' })
  setTimeout(() => filter.focus(), 180)
}
document.getElementById('jump-search').addEventListener('click', focusSearch)
window.addEventListener('keydown', (e) => {
  if (e.key === '/' && document.activeElement !== filter && !['INPUT', 'TEXTAREA'].includes(document.activeElement?.tagName)) {
    e.preventDefault()
    focusSearch()
  }
})

renderModules()

// Interactive sharing pipeline
const stages = Array.from(document.querySelectorAll('.stage'))
const detailTag = document.getElementById('stage-detail-tag')
const detailMeta = document.getElementById('stage-detail-meta')
const detailBody = document.getElementById('stage-detail-body')

stages.forEach((btn) => {
  btn.addEventListener('click', () => {
    const idx = Number(btn.dataset.step)
    const data = STAGES[idx]
    if (!data) return
    stages.forEach((s) => {
      const active = s === btn
      s.classList.toggle('is-active', active)
      s.setAttribute('aria-selected', String(active))
    })
    detailTag.textContent = data.tag
    detailMeta.textContent = data.meta
    detailBody.textContent = data.body
  })
})

// Copy build commands
const copyButton = document.getElementById('copy-build')
const copyStatus = document.getElementById('copy-status')
let copyTimer

copyButton.addEventListener('click', async () => {
  const text = document.getElementById('build-commands').textContent
  clearTimeout(copyTimer)
  try {
    await navigator.clipboard.writeText(text)
    copyButton.textContent = 'Copied'
    copyButton.classList.add('is-copied')
    copyStatus.textContent = 'Build commands copied'
  } catch {
    copyButton.textContent = 'Select manually'
    copyStatus.textContent = 'Clipboard unavailable'
  }
  copyTimer = setTimeout(() => {
    copyButton.textContent = 'Copy'
    copyButton.classList.remove('is-copied')
  }, 1800)
})

// Mobile menu
const menuToggle = document.getElementById('menu-toggle')
const mobileNav = document.getElementById('mobile-nav')
menuToggle.addEventListener('click', () => {
  const open = menuToggle.getAttribute('aria-expanded') === 'true'
  menuToggle.setAttribute('aria-expanded', String(!open))
  mobileNav.hidden = open
})
mobileNav.querySelectorAll('a').forEach((a) => {
  a.addEventListener('click', () => {
    menuToggle.setAttribute('aria-expanded', 'false')
    mobileNav.hidden = true
  })
})

// Scrollspy
const navLinks = Array.from(document.querySelectorAll('.topnav a, .mobile-nav a'))
const sectionIds = [...new Set(navLinks.map((a) => a.getAttribute('href')))]
const sections = sectionIds.map((id) => document.querySelector(id)).filter(Boolean)

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const target = `#${entry.target.id}`
        navLinks.forEach((a) => {
          if (a.getAttribute('href') === target) {
            a.setAttribute('aria-current', 'true')
          } else {
            a.removeAttribute('aria-current')
          }
        })
      }
    },
    { rootMargin: '-25% 0px -60% 0px' },
  )
  sections.forEach((s) => observer.observe(s))
}
