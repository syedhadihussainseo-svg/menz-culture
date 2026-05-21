export const formatPrice = (price) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(price)

export const formatDiscount = (original, current) => {
  if (!original || original <= current) return null
  return Math.round(((original - current) / original) * 100)
}

export const clamp = (value, min, max) => Math.min(Math.max(value, min), max)

export const lerp = (a, b, t) => a + (b - a) * t

export const generateInitials = (name) =>
  name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2)

export const truncate = (str, maxLength = 80) =>
  str.length > maxLength ? str.slice(0, maxLength) + '...' : str

export const debounce = (fn, delay) => {
  let timer
  return (...args) => {
    clearTimeout(timer)
    timer = setTimeout(() => fn(...args), delay)
  }
}

export const throttle = (fn, limit) => {
  let lastCall = 0
  return (...args) => {
    const now = Date.now()
    if (now - lastCall >= limit) {
      lastCall = now
      return fn(...args)
    }
  }
}

export const hexToRgba = (hex, alpha = 1) => {
  const r = parseInt(hex.slice(1, 3), 16)
  const g = parseInt(hex.slice(3, 5), 16)
  const b = parseInt(hex.slice(5, 7), 16)
  return `rgba(${r}, ${g}, ${b}, ${alpha})`
}

export const getContrastColor = (hexBg) => {
  const r = parseInt(hexBg.slice(1, 3), 16)
  const g = parseInt(hexBg.slice(3, 5), 16)
  const b = parseInt(hexBg.slice(5, 7), 16)
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255
  return luminance > 0.5 ? '#080808' : '#F0EDE8'
}

export const validateEmail = (email) =>
  /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)

export const groupBy = (arr, key) =>
  arr.reduce((acc, item) => {
    const group = item[key]
    if (!acc[group]) acc[group] = []
    acc[group].push(item)
    return acc
  }, {})

export const sleep = (ms) => new Promise(resolve => setTimeout(resolve, ms))

export const isFirstVisit = () => {
  const visited = sessionStorage.getItem('menz-visited')
  if (!visited) {
    sessionStorage.setItem('menz-visited', 'true')
    return true
  }
  return false
}

export const shimmerPlaceholder =
  'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="500"%3E%3Crect width="100%25" height="100%25" fill="%23161616"/%3E%3C/svg%3E'
