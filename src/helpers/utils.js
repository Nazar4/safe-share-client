export const capitalize = (str) => {
  if (!str) {
    return ''
  }
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase()
}

export const normalizeRole = (role) => {
  if (role.indexOf('_') !== -1) {
    const { 0: part1, 1: part2 } = role.split('_')
    return `${capitalize(part1)} ${capitalize(part2)}`
  }
  return capitalize(role)
}

export const formatDate = (dateStr) => {
  const date = new Date(dateStr)
  if (isNaN(date)) {
    throw new Error('Invalid Date string')
  }

  const day = String(date.getDate()).padStart(2, '0')
  const month = date.toLocaleString('en-US', { month: 'short' }) // Get short month name
  const year = date.getFullYear()

  return `${day} ${month} ${year}`
}
