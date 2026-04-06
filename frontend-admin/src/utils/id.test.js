/**
 * ID生成工具测试
 */
import { describe, it, expect } from 'vitest'
import { generateId } from './id'

describe('id utils', () => {
  describe('generateId', () => {
    it('should generate unique ids', () => {
      const ids = new Set()
      for (let i = 0; i < 100; i++) {
        ids.add(generateId())
      }
      expect(ids.size).toBe(100)
    })

    it('should generate string id', () => {
      const id = generateId()
      expect(typeof id).toBe('string')
    })

    it('should generate non-empty id', () => {
      const id = generateId()
      expect(id.length).toBeGreaterThan(0)
    })
  })
})
