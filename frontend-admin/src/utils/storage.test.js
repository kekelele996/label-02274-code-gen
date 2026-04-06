/**
 * 存储工具测试
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import storage from './storage'

describe('storage utils', () => {
  beforeEach(() => {
    // 清理 localStorage
    localStorage.clear()
    vi.clearAllMocks()
  })

  describe('set', () => {
    it('should save data to localStorage', () => {
      const data = { projects: [], tasks: [] }
      storage.set(data)

      const saved = localStorage.getItem('gantt_data')
      expect(saved).toBeTruthy()
      expect(JSON.parse(saved)).toEqual(data)
    })

    it('should handle complex data structures', () => {
      const data = {
        projects: [{ id: 'p1', name: 'Test' }],
        tasks: [{ id: 't1', name: 'Task 1' }],
        dependencies: []
      }
      storage.set(data)

      const saved = JSON.parse(localStorage.getItem('gantt_data'))
      expect(saved.projects).toHaveLength(1)
      expect(saved.tasks).toHaveLength(1)
    })
  })

  describe('get', () => {
    it('should retrieve data from localStorage', () => {
      const data = { projects: [{ id: 'p1' }] }
      localStorage.setItem('gantt_data', JSON.stringify(data))

      const result = storage.get()
      expect(result).toEqual(data)
    })

    it('should return null for empty storage', () => {
      const result = storage.get()
      expect(result).toBeNull()
    })

    it('should return null for invalid JSON', () => {
      localStorage.setItem('gantt_data', 'invalid json')
      const result = storage.get()
      expect(result).toBeNull()
    })
  })

  describe('clear', () => {
    it('should remove data from localStorage', () => {
      localStorage.setItem('gantt_data', '{"test": true}')
      storage.clear()

      expect(localStorage.getItem('gantt_data')).toBeNull()
    })
  })
})
