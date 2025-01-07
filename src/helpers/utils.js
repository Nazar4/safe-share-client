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
