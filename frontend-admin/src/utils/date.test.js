/**
 * 日期工具函数测试
 */
import { describe, it, expect, beforeEach } from 'vitest'
import {
  formatDate,
  formatShortDate,
  isWeekend,
  isToday,
  daysBetween,
  addDays,
  generateDateRange
} from './date'

describe('date utils', () => {
  describe('formatDate', () => {
    it('should format Date object to YYYY-MM-DD', () => {
      const date = new Date(2024, 0, 15) // 2024-01-15
      expect(formatDate(date)).toBe('2024-01-15')
    })

    it('should format string date to YYYY-MM-DD', () => {
      expect(formatDate('2024-01-15')).toBe('2024-01-15')
    })

    it('should pad single digit month and day', () => {
      const date = new Date(2024, 0, 5) // 2024-01-05
      expect(formatDate(date)).toBe('2024-01-05')
    })
  })

  describe('formatShortDate', () => {
    it('should format date to MM/DD', () => {
      const date = new Date(2024, 0, 15)
      expect(formatShortDate(date)).toBe('01/15')
    })
  })

  describe('isWeekend', () => {
    it('should return true for Saturday', () => {
      const saturday = new Date(2024, 0, 13) // 2024-01-13 is Saturday
      expect(isWeekend(saturday)).toBe(true)
    })

    it('should return true for Sunday', () => {
      const sunday = new Date(2024, 0, 14) // 2024-01-14 is Sunday
      expect(isWeekend(sunday)).toBe(true)
    })

    it('should return false for weekday', () => {
      const monday = new Date(2024, 0, 15) // 2024-01-15 is Monday
      expect(isWeekend(monday)).toBe(false)
    })
  })

  describe('isToday', () => {
    it('should return true for today', () => {
      const today = new Date()
      expect(isToday(today)).toBe(true)
    })

    it('should return false for other days', () => {
      const yesterday = new Date()
      yesterday.setDate(yesterday.getDate() - 1)
      expect(isToday(yesterday)).toBe(false)
    })
  })

  describe('daysBetween', () => {
    it('should calculate days between two dates', () => {
      const start = '2024-01-01'
      const end = '2024-01-10'
      expect(daysBetween(start, end)).toBe(9)
    })

    it('should return 0 for same date', () => {
      const date = '2024-01-15'
      expect(daysBetween(date, date)).toBe(0)
    })

    it('should handle Date objects', () => {
      const start = new Date(2024, 0, 1)
      const end = new Date(2024, 0, 5)
      expect(daysBetween(start, end)).toBe(4)
    })
  })

  describe('addDays', () => {
    it('should add positive days', () => {
      expect(addDays('2024-01-15', 5)).toBe('2024-01-20')
    })

    it('should subtract with negative days', () => {
      expect(addDays('2024-01-15', -5)).toBe('2024-01-10')
    })

    it('should handle month overflow', () => {
      expect(addDays('2024-01-30', 5)).toBe('2024-02-04')
    })
  })

  describe('generateDateRange', () => {
    it('should generate array of dates', () => {
      const start = new Date(2024, 0, 1)
      const end = new Date(2024, 0, 3)
      const range = generateDateRange(start, end)

      expect(range).toHaveLength(3)
      expect(range[0].getDate()).toBe(1)
      expect(range[1].getDate()).toBe(2)
      expect(range[2].getDate()).toBe(3)
    })

    it('should return single date for same start and end', () => {
      const date = new Date(2024, 0, 15)
      const range = generateDateRange(date, date)
      expect(range).toHaveLength(1)
    })
  })
})
