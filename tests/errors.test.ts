import { describe, expect, it } from 'bun:test'
import { getErrorMessage } from '../app/utils/errors'

describe('getErrorMessage', () => {
  it('prefers an API response message', () => {
    expect(getErrorMessage({ data: { message: 'دسترسی ندارید' } }, 'خطای عمومی')).toBe('دسترسی ندارید')
  })

  it('uses an Error message when API data is unavailable', () => {
    expect(getErrorMessage(new Error('ارتباط قطع شد'), 'خطای عمومی')).toBe('ارتباط قطع شد')
  })

  it('falls back for unknown errors and blank messages', () => {
    expect(getErrorMessage({ data: { message: '   ' } }, 'خطای عمومی')).toBe('خطای عمومی')
    expect(getErrorMessage(null, 'خطای عمومی')).toBe('خطای عمومی')
  })
})
