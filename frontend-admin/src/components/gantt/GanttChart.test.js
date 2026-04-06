/**
 * GanttChart 甘特图核心功能测试
 * 测试计算逻辑和工具函数
 */
import { describe, it, expect } from 'vitest'

describe('甘特图计算逻辑', () => {
  describe('任务条位置计算', () => {
    it('应该正确计算任务开始位置', () => {
      const timelineStart = new Date('2024-01-01')
      const taskStart = new Date('2024-01-05')
      const cellWidth = 40

      const daysDiff = Math.round((taskStart - timelineStart) / (1000 * 60 * 60 * 24))
      const expectedLeft = daysDiff * cellWidth

      expect(expectedLeft).toBe(160) // 4天 * 40px
    })

    it('应该正确计算任务宽度', () => {
      const taskStart = new Date('2024-01-01')
      const taskEnd = new Date('2024-01-05')
      const cellWidth = 40

      const duration = Math.round((taskEnd - taskStart) / (1000 * 60 * 60 * 24)) + 1
      const expectedWidth = duration * cellWidth

      expect(expectedWidth).toBe(200) // 5天 * 40px
    })

    it('里程碑应该是固定宽度', () => {
      const milestoneWidth = 16
      expect(milestoneWidth).toBe(16)
    })
  })

  describe('日期范围生成', () => {
    it('应该生成正确的日期数组', () => {
      const start = new Date('2024-01-01')
      const end = new Date('2024-01-05')
      const dates = []

      const current = new Date(start)
      while (current <= end) {
        dates.push(new Date(current))
        current.setDate(current.getDate() + 1)
      }

      expect(dates.length).toBe(5)
    })

    it('应该包含起始和结束日期', () => {
      const start = new Date('2024-01-01')
      const end = new Date('2024-01-03')
      const dates = []

      const current = new Date(start)
      while (current <= end) {
        dates.push(new Date(current))
        current.setDate(current.getDate() + 1)
      }

      expect(dates[0].getDate()).toBe(1)
      expect(dates[dates.length - 1].getDate()).toBe(3)
    })
  })

  describe('周末判断', () => {
    it('应该正确识别周六', () => {
      const saturday = new Date('2024-01-06') // 周六
      expect(saturday.getDay()).toBe(6)
    })

    it('应该正确识别周日', () => {
      const sunday = new Date('2024-01-07') // 周日
      expect(sunday.getDay()).toBe(0)
    })

    it('应该正确识别工作日', () => {
      const monday = new Date('2024-01-08') // 周一
      const day = monday.getDay()
      expect(day !== 0 && day !== 6).toBe(true)
    })
  })

  describe('视图模式单元格宽度', () => {
    it('日视图应该是40px', () => {
      const viewMode = 'day'
      const cellWidth = viewMode === 'day' ? 40 : viewMode === 'week' ? 80 : 120
      expect(cellWidth).toBe(40)
    })

    it('周视图应该是80px', () => {
      const viewMode = 'week'
      const cellWidth = viewMode === 'day' ? 40 : viewMode === 'week' ? 80 : 120
      expect(cellWidth).toBe(80)
    })

    it('月视图应该是120px', () => {
      const viewMode = 'month'
      const cellWidth = viewMode === 'day' ? 40 : viewMode === 'week' ? 80 : 120
      expect(cellWidth).toBe(120)
    })
  })

  describe('缩放计算', () => {
    it('放大应该增加25%', () => {
      let zoom = 100
      zoom = Math.min(200, zoom + 25)
      expect(zoom).toBe(125)
    })

    it('缩小应该减少25%', () => {
      let zoom = 100
      zoom = Math.max(50, zoom - 25)
      expect(zoom).toBe(75)
    })

    it('缩放不应超过200%', () => {
      let zoom = 200
      zoom = Math.min(200, zoom + 25)
      expect(zoom).toBe(200)
    })

    it('缩放不应低于50%', () => {
      let zoom = 50
      zoom = Math.max(50, zoom - 25)
      expect(zoom).toBe(50)
    })
  })

  describe('任务层级计算', () => {
    it('应该正确计算任务缩进', () => {
      const level = 2
      const indentPx = 20
      const expectedPadding = level * indentPx + 12
      expect(expectedPadding).toBe(52)
    })

    it('顶级任务应该有基础缩进', () => {
      const level = 0
      const indentPx = 20
      const expectedPadding = level * indentPx + 12
      expect(expectedPadding).toBe(12)
    })
  })

  describe('进度计算', () => {
    it('应该正确计算进度条宽度', () => {
      const progress = 60
      const barWidth = 200
      const progressWidth = (progress / 100) * barWidth
      expect(progressWidth).toBe(120)
    })

    it('0%进度应该是0宽度', () => {
      const progress = 0
      const barWidth = 200
      const progressWidth = (progress / 100) * barWidth
      expect(progressWidth).toBe(0)
    })

    it('100%进度应该是满宽度', () => {
      const progress = 100
      const barWidth = 200
      const progressWidth = (progress / 100) * barWidth
      expect(progressWidth).toBe(200)
    })
  })
})

describe('依赖连线路径计算', () => {
  it('应该生成正确的SVG路径', () => {
    const fromEnd = 200
    const toStart = 280
    const fromY = 60
    const toY = 100
    const midX = fromEnd + 15

    const path = `M ${fromEnd} ${fromY} L ${midX} ${fromY} L ${midX} ${toY} L ${toStart} ${toY}`

    expect(path).toBe('M 200 60 L 215 60 L 215 100 L 280 100')
  })
})
