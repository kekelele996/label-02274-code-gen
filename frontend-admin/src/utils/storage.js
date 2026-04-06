/**
 * 本地存储工具（带错误处理）
 */

const STORAGE_KEY = 'gantt_data'

export const storage = {
  get(defaultValue = null) {
    try {
      const item = localStorage.getItem(STORAGE_KEY)
      if (item === null) return defaultValue
      return JSON.parse(item)
    } catch (error) {
      console.error('读取本地存储失败:', error)
      return defaultValue
    }
  },

  set(value) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(value))
      return true
    } catch (error) {
      console.error('保存本地存储失败:', error)
      if (error.name === 'QuotaExceededError') {
        console.warn('存储空间不足')
      }
      return false
    }
  },

  clear() {
    try {
      localStorage.removeItem(STORAGE_KEY)
      return true
    } catch (error) {
      console.error('清除本地存储失败:', error)
      return false
    }
  }
}

export default storage
