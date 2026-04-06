/**
 * 错误处理工具测试
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import {
  AppError,
  ErrorTypes,
  handleError,
  safeExecute,
  validateRequired,
  validateDateRange,
  withErrorHandling
} from './errorHandler'

// Mock logger
vi.mock('./logger', () => ({
  default: {
    error: vi.fn(),
    warn: vi.fn(),
    info: vi.fn()
  }
}))

describe('errorHandler', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    // Mock window.$message
    window.$message = {
      error: vi.fn(),
      warning: vi.fn(),
      success: vi.fn()
    }
  })

  describe('AppError', () => {
    it('应该创建自定义错误', () => {
      const error = new AppError(ErrorTypes.VALIDATION, '验证失败', { field: 'name' })

      expect(error).toBeInstanceOf(Error)
      expect(error.name).toBe('AppError')
      expect(error.type).toBe(ErrorTypes.VALIDATION)
      expect(error.message).toBe('验证失败')
      expect(error.details).toEqual({ field: 'name' })
      expect(error.timestamp).toBeDefined()
    })
  })

  describe('handleError', () => {
    it('应该处理AppError', () => {
      const error = new AppError(ErrorTypes.VALIDATION, '测试错误')
      const result = handleError(error, 'TestContext')

      expect(result.userMessage).toBe('测试错误')
      expect(window.$message.error).toHaveBeenCalledWith('测试错误')
    })

    it('应该处理普通Error', () => {
      const error = new Error('普通错误')
      const result = handleError(error, 'TestContext')

      expect(result.logMessage).toBe('普通错误')
      expect(window.$message.error).toHaveBeenCalled()
    })

    it('应该处理非Error对象', () => {
      const result = handleError('字符串错误', 'TestContext')

      expect(window.$message.error).toHaveBeenCalled()
    })
  })

  describe('safeExecute', () => {
    it('成功时应该返回函数结果', () => {
      const result = safeExecute(() => 'success', 'default')
      expect(result).toBe('success')
    })

    it('失败时应该返回默认值', () => {
      const result = safeExecute(() => {
        throw new Error('error')
      }, 'default')
      expect(result).toBe('default')
    })

    it('默认值为null', () => {
      const result = safeExecute(() => {
        throw new Error('error')
      })
      expect(result).toBeNull()
    })
  })

  describe('validateRequired', () => {
    it('所有字段存在时应该通过', () => {
      const data = { name: 'test', email: 'test@example.com' }
      expect(() => validateRequired(data, ['name', 'email'])).not.toThrow()
    })

    it('缺少字段时应该抛出错误', () => {
      const data = { name: 'test' }
      expect(() => validateRequired(data, ['name', 'email'])).toThrow(AppError)
    })

    it('空字符串应该视为缺失', () => {
      const data = { name: '', email: 'test@example.com' }
      expect(() => validateRequired(data, ['name', 'email'])).toThrow()
    })

    it('null应该视为缺失', () => {
      const data = { name: null, email: 'test@example.com' }
      expect(() => validateRequired(data, ['name', 'email'])).toThrow()
    })

    it('错误消息应该包含缺失字段', () => {
      const data = { name: 'test' }
      try {
        validateRequired(data, ['name', 'email', 'phone'])
      } catch (error) {
        expect(error.message).toContain('email')
        expect(error.message).toContain('phone')
      }
    })
  })

  describe('validateDateRange', () => {
    it('有效日期范围应该通过', () => {
      expect(() => validateDateRange('2024-01-01', '2024-01-31')).not.toThrow()
    })

    it('相同日期应该通过', () => {
      expect(() => validateDateRange('2024-01-15', '2024-01-15')).not.toThrow()
    })

    it('开始日期晚于结束日期应该抛出错误', () => {
      expect(() => validateDateRange('2024-01-31', '2024-01-01')).toThrow(AppError)
    })

    it('无效日期格式应该抛出错误', () => {
      expect(() => validateDateRange('invalid', '2024-01-01')).toThrow(AppError)
    })
  })

  describe('withErrorHandling', () => {
    it('应该包装异步函数', async () => {
      const fn = vi.fn().mockResolvedValue('result')
      const wrapped = withErrorHandling(fn, 'TestContext')

      const result = await wrapped('arg1', 'arg2')

      expect(fn).toHaveBeenCalledWith('arg1', 'arg2')
      expect(result).toBe('result')
    })

    it('应该捕获并处理错误', async () => {
      const fn = vi.fn().mockRejectedValue(new Error('async error'))
      const wrapped = withErrorHandling(fn, 'TestContext')

      await expect(wrapped()).rejects.toThrow('async error')
      expect(window.$message.error).toHaveBeenCalled()
    })
  })
})
