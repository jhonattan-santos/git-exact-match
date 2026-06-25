import { describe, expect, it } from 'vitest'
import { validateUsername } from './username-validation'

describe('validateUsername', () => {
  it.each(['octocat', 'user-name', 'A1', 'a'.repeat(39)])('aceita %s', (value) => {
    expect(validateUsername(value)).toBeNull()
  })

  it.each(['', ' ', '-user', 'user-', 'user--name', 'user_name', 'a'.repeat(40)])(
    'rejeita %s',
    (value) => expect(validateUsername(value)).toBeTruthy(),
  )
})
