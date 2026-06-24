const USERNAME_PATTERN = /^(?!-)(?!.*--)[a-zd](?:[a-z\d-]{0,37}[a-z\d])?$/i

export function validateUsername(value: string): string | null {
  const username = value.trim()
  if (!username) return 'Digite um nome de usuário.'
  if (!USERNAME_PATTERN.test(username)) {
    return 'Use até 39 letras, números ou hífens, sem hífens nas extremidades ou repetidos.'
  }
  return null
}
