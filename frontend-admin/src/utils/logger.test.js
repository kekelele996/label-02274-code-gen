/**
 * 日志工具测试
 */
import { describe, it, expect, vi, beforeEach } from 'vitest'
import logger from './logger'

describe('logger', () => {
  beforeEach(() => {
    vi.clearAllMocks()
    logger.clearHistory()
  })

  describe('日志级别', () => {
    it('debug应该记录调试信息', () => {
      const spy = vi.spyOn(console, 'debug').mockImplementation(() => {})
      logger.debug('TestModule', '调试消息', { key: 'value' })

      // 开发环境下应该输出
      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })

    it('info应该记录信息', () => {
      const spy = vi.spyOn(console, 'info').mockImplementation(() => {})
      logger.info('TestModule', '信息消息')

      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })

    it('warn应该记录警告', () => {
      const spy = vi.spyOn(console, 'warn').mockImplementation(() => {})
      logger.warn('TestModule', '警告消息')

      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })

    it('error应该记录错误', () => {
      const spy = vi.spyOn(console, 'error').mockImplementation(() => {})
      logger.error('TestModule', '错误消息', new Error('test'))

      expect(spy).toHaveBeenCalled()
      spy.mockRestore()
    })
  })

  describe('日志历史', () => {
    it('应该保存日志历史', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('Module1', '消息1')
      logger.info('Module2', '消息2')

      const history = logger.getHistory()
      expect(history.length).toBe(2)
      expect(history[0].module).toBe('Module1')
      expect(history[1].module).toBe('Module2')
    })

    it('clearHistory应该清空历史', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('Module', '消息')
      expect(logger.getHistory().length).toBe(1)

      logger.clearHistory()
      expect(logger.getHistory().length).toBe(0)
    })

    it('exportLogs应该返回JSON字符串', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('Module', '消息', { data: 'test' })

      const exported = logger.exportLogs()
      expect(typeof exported).toBe('string')

      const parsed = JSON.parse(exported)
      expect(Array.isArray(parsed)).toBe(true)
      expect(parsed[0].module).toBe('Module')
    })
  })

  describe('日志条目格式', () => {
    it('应该包含时间戳', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('Module', '消息')

      const history = logger.getHistory()
      expect(history[0].timestamp).toBeDefined()
      expect(history[0].timestamp).toMatch(/^\d{4}-\d{2}-\d{2}T/)
    })

    it('应该包含级别', () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {})

      logger.warn('Module', '警告')

      const history = logger.getHistory()
      expect(history[0].level).toBe('WARN')
    })

    it('应该包含模块名', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('MyModule', '消息')

      const history = logger.getHistory()
      expect(history[0].module).toBe('MyModule')
    })

    it('应该包含消息', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('Module', '测试消息')

      const history = logger.getHistory()
      expect(history[0].message).toBe('测试消息')
    })

    it('应该包含数据（如果提供）', () => {
      vi.spyOn(console, 'info').mockImplementation(() => {})

      logger.info('Module', '消息', { key: 'value' })

      const history = logger.getHistory()
      expect(history[0].data).toEqual({ key: 'value' })
    })
  })

  describe('错误日志', () => {
    it('应该处理Error对象', () => {
      vi.spyOn(console, 'error').mockImplementation(() => {})

      const error = new Error('测试错误')
      logger.error('Module', '发生错误', error)

      const history = logger.getHistory()
      expect(history[0].data.name).toBe('Error')
      expect(history[0].data.message).toBe('测试错误')
      expect(history[0].data.stack).toBeDefined()
    })
  })

  describe('性能计时', () => {
    it('time和timeEnd应该调用console方法', () => {
      const timeSpy = vi.spyOn(console, 'time').mockImplementation(() => {})
      const timeEndSpy = vi.spyOn(console, 'timeEnd').mockImplementation(() => {})

      logger.time('operation')
      logger.timeEnd('operation')

      expect(timeSpy).toHaveBeenCalledWith('operation')
      expect(timeEndSpy).toHaveBeenCalledWith('operation')

      timeSpy.mockRestore()
      timeEndSpy.mockRestore()
    })
  })
})
