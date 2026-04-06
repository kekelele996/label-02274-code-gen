/**
 * 日志工具
 * 提供统一的日志记录接口，支持不同级别和环境配置
 */

const LOG_LEVELS = {
  DEBUG: 0,
  INFO: 1,
  WARN: 2,
  ERROR: 3,
  NONE: 4
}

// 根据环境设置日志级别
const currentLevel = import.meta.env.PROD ? LOG_LEVELS.WARN : LOG_LEVELS.DEBUG

// 日志存储（用于调试和导出）
const logHistory = []
const MAX_HISTORY = 100

const formatMessage = (level, module, message, data) => {
  const timestamp = new Date().toISOString()
  return {
    timestamp,
    level,
    module,
    message,
    data: data ? JSON.parse(JSON.stringify(data)) : undefined
  }
}

const addToHistory = (entry) => {
  logHistory.push(entry)
  if (logHistory.length > MAX_HISTORY) {
    logHistory.shift()
  }
}

const logger = {
  /**
   * 调试日志
   */
  debug(module, message, data) {
    if (currentLevel <= LOG_LEVELS.DEBUG) {
      const entry = formatMessage('DEBUG', module, message, data)
      addToHistory(entry)
      console.debug(`[${entry.timestamp}] [DEBUG] [${module}]`, message, data || '')
    }
  },

  /**
   * 信息日志
   */
  info(module, message, data) {
    if (currentLevel <= LOG_LEVELS.INFO) {
      const entry = formatMessage('INFO', module, message, data)
      addToHistory(entry)
      console.info(`[${entry.timestamp}] [INFO] [${module}]`, message, data || '')
    }
  },

  /**
   * 警告日志
   */
  warn(module, message, data) {
    if (currentLevel <= LOG_LEVELS.WARN) {
      const entry = formatMessage('WARN', module, message, data)
      addToHistory(entry)
      console.warn(`[${entry.timestamp}] [WARN] [${module}]`, message, data || '')
    }
  },

  /**
   * 错误日志
   */
  error(module, message, error) {
    if (currentLevel <= LOG_LEVELS.ERROR) {
      const errorData = error instanceof Error ? {
        name: error.name,
        message: error.message,
        stack: error.stack
      } : error

      const entry = formatMessage('ERROR', module, message, errorData)
      addToHistory(entry)
      console.error(`[${entry.timestamp}] [ERROR] [${module}]`, message, errorData || '')
    }
  },

  /**
   * 获取日志历史
   */
  getHistory() {
    return [...logHistory]
  },

  /**
   * 清空日志历史
   */
  clearHistory() {
    logHistory.length = 0
  },

  /**
   * 导出日志为JSON
   */
  exportLogs() {
    return JSON.stringify(logHistory, null, 2)
  },

  /**
   * 性能计时开始
   */
  time(label) {
    if (currentLevel <= LOG_LEVELS.DEBUG) {
      console.time(label)
    }
  },

  /**
   * 性能计时结束
   */
  timeEnd(label) {
    if (currentLevel <= LOG_LEVELS.DEBUG) {
      console.timeEnd(label)
    }
  }
}

export default logger
export { LOG_LEVELS }
