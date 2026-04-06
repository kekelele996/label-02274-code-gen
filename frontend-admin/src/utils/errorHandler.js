/**
 * 全局错误处理
 * 提供统一的错误捕获、处理和用户提示
 */
import logger from './logger'

// 错误类型定义
export const ErrorTypes = {
  VALIDATION: 'VALIDATION',
  STORAGE: 'STORAGE',
  NETWORK: 'NETWORK',
  UNKNOWN: 'UNKNOWN'
}

// 自定义应用错误
export class AppError extends Error {
  constructor(type, message, details = null) {
    super(message)
    this.name = 'AppError'
    this.type = type
    this.details = details
    this.timestamp = new Date().toISOString()
  }
}

// 错误消息映射
const errorMessages = {
  [ErrorTypes.VALIDATION]: '数据验证失败',
  [ErrorTypes.STORAGE]: '数据存储失败',
  [ErrorTypes.NETWORK]: '网络请求失败',
  [ErrorTypes.UNKNOWN]: '发生未知错误'
}

/**
 * 处理错误并显示用户友好的消息
 */
export const handleError = (error, context = 'App') => {
  let userMessage = '操作失败，请重试'
  let logMessage = error.message || '未知错误'

  if (error instanceof AppError) {
    userMessage = error.message || errorMessages[error.type]
    logMessage = `[${error.type}] ${error.message}`
    logger.error(context, logMessage, error.details)
  } else if (error instanceof Error) {
    logger.error(context, logMessage, { stack: error.stack })
  } else {
    logger.error(context, '非标准错误', error)
  }

  // 显示用户提示
  if (window.$message) {
    window.$message.error(userMessage)
  }

  return { userMessage, logMessage }
}

/**
 * 包装异步函数，自动捕获错误
 */
export const withErrorHandling = (fn, context = 'App') => {
  return async (...args) => {
    try {
      return await fn(...args)
    } catch (error) {
      handleError(error, context)
      throw error
    }
  }
}

/**
 * 安全执行函数，错误时返回默认值
 */
export const safeExecute = (fn, defaultValue = null, context = 'App') => {
  try {
    return fn()
  } catch (error) {
    logger.warn(context, '安全执行捕获错误', { error: error.message })
    return defaultValue
  }
}

/**
 * 验证必填字段
 */
export const validateRequired = (data, fields, context = 'Validation') => {
  const missing = fields.filter(field => {
    const value = data[field]
    return value === undefined || value === null || value === ''
  })

  if (missing.length > 0) {
    throw new AppError(
      ErrorTypes.VALIDATION,
      `请填写必填项: ${missing.join(', ')}`,
      { missing, data }
    )
  }

  return true
}

/**
 * 验证日期范围
 */
export const validateDateRange = (startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    throw new AppError(ErrorTypes.VALIDATION, '日期格式无效')
  }

  if (start > end) {
    throw new AppError(ErrorTypes.VALIDATION, '开始日期不能晚于结束日期')
  }

  return true
}

/**
 * 安装全局错误处理器
 */
export const installErrorHandler = (app) => {
  // Vue 错误处理
  app.config.errorHandler = (error, instance, info) => {
    logger.error('Vue', `组件错误: ${info}`, error)
    handleError(error, 'Vue')
  }

  // Vue 警告处理（仅开发环境）
  if (import.meta.env.DEV) {
    app.config.warnHandler = (msg, instance, trace) => {
      logger.warn('Vue', msg, { trace })
    }
  }

  // 全局未捕获错误
  window.addEventListener('error', (event) => {
    logger.error('Global', '未捕获的错误', {
      message: event.message,
      filename: event.filename,
      lineno: event.lineno,
      colno: event.colno
    })
  })

  // Promise 未处理的拒绝
  window.addEventListener('unhandledrejection', (event) => {
    logger.error('Global', '未处理的 Promise 拒绝', {
      reason: event.reason?.message || event.reason
    })
  })

  logger.info('ErrorHandler', '全局错误处理器已安装')
}

export default {
  handleError,
  withErrorHandling,
  safeExecute,
  validateRequired,
  validateDateRange,
  installErrorHandler,
  AppError,
  ErrorTypes
}
