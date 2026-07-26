import { describe, expect, it } from 'bun:test'
import { updateCurrentUserSchema } from '../server/utils/user-validation'

describe('updateCurrentUserSchema', () => {
  it('accepts and normalizes profile updates', () => {
    expect(updateCurrentUserSchema.parse({ name: '  کاربر پرگار  ', avatarUrl: '' })).toEqual({
      name: 'کاربر پرگار',
      avatarUrl: null,
    })
  })

  it('requires current and new passwords together', () => {
    expect(updateCurrentUserSchema.safeParse({ currentPassword: 'password123' }).success).toBe(false)
    expect(updateCurrentUserSchema.safeParse({ newPassword: 'new-password' }).success).toBe(false)
  })

  it('validates avatar URLs and password length', () => {
    expect(updateCurrentUserSchema.safeParse({ name: 'کاربر', avatarUrl: 'not-a-url' }).success).toBe(false)
    expect(updateCurrentUserSchema.safeParse({ currentPassword: 'password123', newPassword: 'short' }).success).toBe(false)
  })
})
