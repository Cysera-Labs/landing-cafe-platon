import './style.css'

/* ---------- Mobile navigation ---------- */
const menuToggle = document.querySelector('[data-menu-toggle]')
const navOverlay = document.querySelector('[data-nav-overlay]')
const pageBody = document.body

const setMenuOpen = (open) => {
  if (!menuToggle || !navOverlay) return
  menuToggle.setAttribute('aria-expanded', String(open))
  navOverlay.classList.toggle('hidden', !open)
  pageBody.classList.toggle('overflow-hidden', open)
}

menuToggle?.addEventListener('click', () => {
  setMenuOpen(menuToggle.getAttribute('aria-expanded') !== 'true')
})

navOverlay?.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => setMenuOpen(false))
})

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') setMenuOpen(false)
})

/* ---------- Header state on scroll ---------- */
const header = document.querySelector('[data-header]')

const syncHeader = () => {
  if (!header) return
  header.dataset.scrolled = String(window.scrollY > 12)
}

syncHeader()
window.addEventListener('scroll', syncHeader, { passive: true })

/* ---------- Reveal on scroll ---------- */
const revealItems = document.querySelectorAll('.reveal')

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible')
          observer.unobserve(entry.target)
        }
      })
    },
    { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
  )

  revealItems.forEach((item) => observer.observe(item))
} else {
  revealItems.forEach((item) => item.classList.add('is-visible'))
}

/* ---------- Menu tabs ---------- */
const tabs = Array.from(document.querySelectorAll('[data-tab]'))
const panels = Array.from(document.querySelectorAll('[data-panel]'))

const selectTab = (tab) => {
  const name = tab.dataset.tab

  tabs.forEach((item) => {
    item.setAttribute('aria-selected', String(item === tab))
    item.tabIndex = item === tab ? 0 : -1
  })

  panels.forEach((panel) => {
    const active = panel.dataset.panel === name
    panel.hidden = !active
    panel.classList.toggle('hidden', !active)
  })
}

tabs.forEach((tab, index) => {
  tab.addEventListener('click', () => selectTab(tab))

  tab.addEventListener('keydown', (event) => {
    const keys = ['ArrowLeft', 'ArrowRight', 'Home', 'End']
    if (!keys.includes(event.key)) return
    event.preventDefault()

    let next = index
    if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length
    if (event.key === 'ArrowRight') next = (index + 1) % tabs.length
    if (event.key === 'Home') next = 0
    if (event.key === 'End') next = tabs.length - 1

    selectTab(tabs[next])
    tabs[next].focus()
  })
})

/* ---------- Open now (WIB / Asia Jakarta) ---------- */
const openBadge = document.querySelector('[data-open-status]')
const openDot = document.querySelector('[data-open-dot]')

if (openBadge) {
  const timeInJakarta = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  })

  const parts = timeInJakarta.format(new Date()).split(':')
  const minutesNow = Number(parts[0]) * 60 + Number(parts[1])
  const isOpen = minutesNow >= 8 * 60 && minutesNow < 20 * 60

  openBadge.textContent = isOpen ? 'Buka sekarang · tutup 20.00' : 'Tutup · buka 08.00'
  if (openDot) {
    openDot.classList.toggle('bg-olive', isOpen)
    openDot.classList.toggle('bg-brick', !isOpen)
  }
}

/* ---------- Highlight today's row in the hours list ---------- */
const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const todayName = new Intl.DateTimeFormat('en-US', {
  timeZone: 'Asia/Jakarta',
  weekday: 'short',
}).format(new Date())
const todayIndex = weekdays.indexOf(todayName)

document.querySelectorAll('[data-day]').forEach((row) => {
  row.dataset.today = String(Number(row.dataset.day) === todayIndex)
})

/* ---------- Endless photo strip ---------- */
const gallery = document.querySelector('[data-gallery]')
const track = gallery?.querySelector('[data-gallery-track]')

if (gallery && track) {
  const photos = [
    { src: '/images/storefront.webp', alt: 'Bagian depan dan teras Platon Coffee' },
    { src: '/images/cappuccino.webp', alt: 'Cappuccino di cangkir merah dengan latte art' },
    { src: '/images/mie-kari.webp', alt: 'Semangkuk mie kari dengan telur setengah matang' },
    { src: '/images/nasi-goreng.webp', alt: 'Nasi goreng kampung dengan telur mata sapi' },
    { src: '/images/tapegato.webp', alt: 'Tapegato dengan es krim vanila' },
    { src: '/images/cake.webp', alt: 'Sepotong cake cokelat di piring putih' },
    { src: '/images/iced-latte.webp', alt: 'Es kopi susu di gelas kaca' },
    { src: '/images/cappuccino-top.webp', alt: 'Cappuccino dilihat dari atas' },
  ]

  // Three copies of the set: the strip starts in the middle one.
  for (let copy = 0; copy < 3; copy += 1) {
    photos.forEach((photo) => {
      const figure = document.createElement('figure')
      figure.className = 'w-[72%] shrink-0 sm:w-[46%] md:w-[32%] lg:w-[23%]'

      const frame = document.createElement('div')
      frame.className = 'overflow-hidden rounded-2xl bg-sand'

      const img = document.createElement('img')
      img.src = photo.src
      img.alt = photo.alt
      img.loading = 'lazy'
      img.className = 'aspect-[4/5] w-full object-cover'

      frame.appendChild(img)
      figure.appendChild(frame)
      track.appendChild(figure)
    })
  }

  let index = photos.length

  const stepSize = () => {
    const first = track.firstElementChild
    if (!first) return 0
    const gap = parseFloat(getComputedStyle(track).columnGap || '12') || 12
    return first.getBoundingClientRect().width + gap
  }

  const position = (animate) => {
    track.style.transition = animate
      ? 'transform 0.55s cubic-bezier(0.16, 1, 0.3, 1)'
      : 'none'
    track.style.transform = `translate3d(${-index * stepSize()}px, 0, 0)`
  }

  // Keep the index inside the middle copy so the strip never reaches an end.
  const normalise = () => {
    const start = photos.length
    const end = photos.length * 2

    while (index >= end) index -= photos.length
    while (index < start) index += photos.length

    position(false)
  }

  let normaliseTimer
  const move = (direction) => {
    index += direction
    position(true)
    window.clearTimeout(normaliseTimer)
    normaliseTimer = window.setTimeout(normalise, 600)
  }

  position(false)

  let resizeTimer
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer)
    resizeTimer = window.setTimeout(() => position(false), 120)
  })

  gallery.querySelector('[data-gallery-prev]')?.addEventListener('click', () => move(-1))
  gallery.querySelector('[data-gallery-next]')?.addEventListener('click', () => move(1))
}
