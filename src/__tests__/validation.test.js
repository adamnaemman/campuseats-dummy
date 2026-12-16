import { describe, it, expect } from 'vitest'
import { validateCheckout } from '../validation.js'
 
describe('validateCheckout', () => {
  it('accepts a complete, valid order', () => {
    expect(validateCheckout({ name: 'Aisyah', mahallah: 'Aminah', pickupTime: '12:30' })).toEqual({})
  })
 
  it('reports every missing field', () => {
    const errors = validateCheckout({ name: '', mahallah: '', pickupTime: '' })
    expect(Object.keys(errors)).toEqual(['name', 'mahallah', 'pickupTime'])
  })
 
  it('rejects a pickup time outside opening hours', () => {
    const errors = validateCheckout({ name: 'Aisyah', mahallah: 'Aminah', pickupTime: '23:15' })
    expect(errors.pickupTime).toMatch(/between/)
  })
})