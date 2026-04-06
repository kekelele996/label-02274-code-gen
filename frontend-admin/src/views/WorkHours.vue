<template>
  <div class="work-hours">
    <!-- 顶部筛选栏 -->
    <div class="filter-bar">
      <div class="filter-left">
        <GSelect
          v-model="selectedProjectId"
          :options="projectOptions"
          placeholder="选择项目"
          style="width: 200px"
        />
      </div>
      <div class="filter-right">
        <span class="summary-text">
          总预估工时: <strong>{{ totalEstimated }}</strong> 小时 |
          总实际工时: <strong>{{ totalActual }}</strong> 小时 |
          完成率: <strong :class="completionRateClass">{{ completionRate }}%</strong>
        </span>
      </div>
    </div>

    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-icon" style="background: #409EFF20; color: #409EFF">
          📋
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ stats.byStatus.pending.count }}
          </div>
          <div class="stat-label">
            待开始任务
          </div>
          <div class="stat-hours">
            预估: {{ stats.byStatus.pending.estimated }}h |
            实际: {{ stats.byStatus.pending.actual }}h
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #E6A23C20; color: #E6A23C">
          🔄
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ stats.byStatus.progress.count }}
          </div>
          <div class="stat-label">
            进行中任务
          </div>
          <div class="stat-hours">
            预估: {{ stats.byStatus.progress.estimated }}h |
            实际: {{ stats.byStatus.progress.actual }}h
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #67C23A20; color: #67C23A">
          ✓
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ stats.byStatus.completed.count }}
          </div>
          <div class="stat-label">
            已完成任务
          </div>
          <div class="stat-hours">
            预估: {{ stats.byStatus.completed.estimated }}h |
            实际: {{ stats.byStatus.completed.actual }}h
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #F56C6C20; color: #F56C6C">
          ⚠
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ stats.byStatus.delayed.count }}
          </div>
          <div class="stat-label">
            已延期任务
          </div>
          <div class="stat-hours">
            预估: {{ stats.byStatus.delayed.estimated }}h |
            实际: {{ stats.byStatus.delayed.actual }}h
          </div>
        </div>
      </div>
    </div>

    <!-- 成员工时统计 -->
    <div class="card member-stats">
      <div class="section-header">
        <h3>成员工时统计</h3>
      </div>
      <div v-if="memberStats.length > 0" class="member-list">
        <div v-for="memberStat in memberStats" :key="memberStat.memberId" class="member-item">
          <div class="member-header">
            <div class="member-info">
              <span class="avatar">{{ memberStat.memberName.charAt(0) }}</span>
              <span class="member-name">{{ memberStat.memberName }}</span>
            </div>
            <div class="member-summary">
              <span class="task-count">{{ memberStat.count }} 个任务</span>
              <span class="hours">
                预估: <strong>{{ memberStat.estimated }}</strong>h |
                实际: <strong>{{ memberStat.actual }}</strong>h
              </span>
            </div>
          </div>
          <div class="member-progress">
            <div class="progress-bar-wrapper">
              <div class="progress-bar">
                <div
                  class="progress-fill"
                  :style="{ width: memberStat.progress + '%' }"
                  :class="getProgressClass(memberStat.progress)"
                />
              </div>
              <span class="progress-text">{{ memberStat.progress }}%</span>
            </div>
          </div>
          <div v-if="memberStat.tasks.length > 0" class="member-tasks">
            <div v-for="task in memberStat.tasks" :key="task.id" class="task-item">
              <div class="task-name">
                {{ task.name }}
              </div>
              <div class="task-status" :class="'status-' + task.status">
                {{ statusText[task.status] }}
              </div>
              <div class="task-hours">
                预估: {{ task.estimatedHours || 0 }}h |
                实际: {{ task.actualHours || 0 }}h
              </div>
            </div>
          </div>
        </div>
      </div>
      <div v-else class="empty-state">
        暂无成员工时数据
      </div>
    </div>

    <!-- 任务状态工时统计图表 -->
    <div class="card status-chart">
      <div class="section-header">
        <h3>按状态统计工时</h3>
      </div>
      <div class="chart-container">
        <div class="chart-bars">
          <div
            v-for="(statusData, status) in stats.byStatus"
            :key="status"
            class="chart-bar-group"
          >
            <div class="bar-label">
              {{ statusText[status] }}
            </div>
            <div class="bars">
              <div class="bar-wrapper">
                <div
                  class="bar estimated"
                  :style="{ height: getBarHeight(statusData.estimated, maxHours) + '%' }"
                >
                  <span class="bar-value">{{ statusData.estimated }}</span>
                </div>
                <span class="bar-title">预估</span>
              </div>
              <div class="bar-wrapper">
                <div
                  class="bar actual"
                  :style="{ height: getBarHeight(statusData.actual, maxHours) + '%' }"
                >
                  <span class="bar-value">{{ statusData.actual }}</span>
                </div>
                <span class="bar-title">实际</span>
              </div>
            </div>
            <div class="bar-count">
              {{ statusData.count }} 个任务
            </div>
          </div>
        </div>
        <div class="chart-legend">
          <div class="legend-item">
            <span class="legend-color estimated" />
            <span>预估工时</span>
          </div>
          <div class="legend-item">
            <span class="legend-color actual" />
            <span>实际工时</span>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue'
import { useStore } from '@/store'
import { GSelect } from '@/components/ui'

const store = useStore()

// 状态
const selectedProjectId = ref('')

// 状态文本映射
const statusText = {
  pending: '待开始',
  progress: '进行中',
  completed: '已完成',
  delayed: '已延期'
}

// 计算属性
const projectOptions = computed(() => {
  const opts = [{ label: '全部项目', value: '' }]
  store.projects.value.forEach(p => {
    opts.push({ label: p.name, value: p.id })
  })
  return opts
})

const stats = computed(() => {
  if (selectedProjectId.value) {
    return store.getWorkHoursStats(selectedProjectId.value)
  }
  return store.getWorkHoursStats()
})

const totalEstimated = computed(() => stats.value.totalEstimated)
const totalActual = computed(() => stats.value.totalActual)

const completionRate = computed(() => {
  if (totalEstimated.value === 0) return 0
  return Math.round((totalActual.value / totalEstimated.value) * 100)
})

const completionRateClass = computed(() => {
  if (completionRate.value >= 80) return 'high'
  if (completionRate.value >= 50) return 'medium'
  return 'low'
})

const memberStats = computed(() => {
  const result = []
  const byMember = stats.value.byMember

  for (const memberId in byMember) {
    const memberData = byMember[memberId]
    const member = store.getMember(memberId)

    if (member) {
      const progress = memberData.estimated > 0
        ? Math.round((memberData.actual / memberData.estimated) * 100)
        : 0

      result.push({
        memberId,
        memberName: member.name,
        estimated: memberData.estimated,
        actual: memberData.actual,
        count: memberData.count,
        progress,
        tasks: memberData.tasks
      })
    }
  }

  return result.sort((a, b) => b.actual - a.actual)
})

const maxHours = computed(() => {
  let max = 0
  for (const status in stats.value.byStatus) {
    const data = stats.value.byStatus[status]
    max = Math.max(max, data.estimated, data.actual)
  }
  return max || 1
})

// 方法
const getProgressClass = (progress) => {
  if (progress >= 80) return 'high'
  if (progress >= 50) return 'medium'
  return 'low'
}

const getBarHeight = (value, max) => {
  if (max === 0) return 0
  return Math.max((value / max) * 100, 5)
}

// 初始化
watch(() => store.projects.value, (projects) => {
  if (projects.length > 0 && !selectedProjectId.value) {
    // 默认选中全部项目
  }
}, { immediate: true })
</script>

<style scoped>
.work-hours {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 筛选栏 */
.filter-bar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}

.summary-text {
  font-size: 14px;
  color: #606266;
}

.summary-text strong {
  color: #303133;
  font-size: 16px;
}

/* 统计卡片 */
.stat-cards {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  display: flex;
  align-items: flex-start;
  gap: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.2s, box-shadow 0.2s;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.1);
}

.stat-icon {
  width: 48px;
  height: 48px;
  border-radius: 10px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
}

.stat-info {
  flex: 1;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #303133;
}

.stat-label {
  font-size: 13px;
  color: #909399;
  margin-top: 4px;
}

.stat-hours {
  font-size: 12px;
  color: #909399;
  margin-top: 8px;
}

/* 卡片 */
.card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.section-header h3 {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

/* 成员统计 */
.member-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.member-item {
  padding: 16px;
  background: #fafafa;
  border-radius: 8px;
  border: 1px solid #ebeef5;
}

.member-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.member-info {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: linear-gradient(135deg, #409eff, #67c23a);
  display: flex;
  align-items: center;
  justify-content: center;
  color: #fff;
  font-weight: 600;
  font-size: 14px;
}

.member-name {
  font-size: 15px;
  font-weight: 500;
  color: #303133;
}

.member-summary {
  display: flex;
  align-items: center;
  gap: 16px;
}

.task-count {
  font-size: 13px;
  color: #909399;
}

.hours {
  font-size: 13px;
  color: #606266;
}

.hours strong {
  color: #303133;
}

.member-progress {
  margin-bottom: 12px;
}

.progress-bar-wrapper {
  display: flex;
  align-items: center;
  gap: 12px;
}

.progress-bar {
  flex: 1;
  height: 8px;
  background: #e4e7ed;
  border-radius: 4px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  transition: width 0.3s;
}

.progress-fill.high {
  background: #67c23a;
}

.progress-fill.medium {
  background: #e6a23c;
}

.progress-fill.low {
  background: #f56c6c;
}

.progress-text {
  font-size: 13px;
  font-weight: 600;
  color: #606266;
  min-width: 40px;
}

.member-tasks {
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.task-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 0;
  border-bottom: 1px dashed #ebeef5;
}

.task-item:last-child {
  border-bottom: none;
}

.task-name {
  flex: 1;
  font-size: 13px;
  color: #606266;
}

.task-status {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  margin-right: 12px;
}

.task-status.status-pending {
  background: #f4f4f5;
  color: #909399;
}

.task-status.status-progress {
  background: #fdf6ec;
  color: #e6a23c;
}

.task-status.status-completed {
  background: #f0f9eb;
  color: #67c23a;
}

.task-status.status-delayed {
  background: #fef0f0;
  color: #f56c6c;
}

.task-hours {
  font-size: 12px;
  color: #909399;
  min-width: 140px;
  text-align: right;
}

/* 状态图表 */
.chart-container {
  padding: 20px 0;
}

.chart-bars {
  display: flex;
  justify-content: space-around;
  align-items: flex-end;
  min-height: 200px;
  padding: 0 40px;
}

.chart-bar-group {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 8px;
}

.bar-label {
  font-size: 13px;
  font-weight: 500;
  color: #606266;
  margin-bottom: 8px;
}

.bars {
  display: flex;
  gap: 16px;
  align-items: flex-end;
  height: 160px;
}

.bar-wrapper {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
}

.bar {
  width: 40px;
  border-radius: 4px 4px 0 0;
  position: relative;
  transition: height 0.3s;
  min-height: 4px;
}

.bar.estimated {
  background: linear-gradient(180deg, #409eff, #66b1ff);
}

.bar.actual {
  background: linear-gradient(180deg, #67c23a, #85ce61);
}

.bar-value {
  position: absolute;
  top: -24px;
  left: 50%;
  transform: translateX(-50%);
  font-size: 12px;
  font-weight: 600;
  color: #303133;
  white-space: nowrap;
}

.bar-title {
  font-size: 12px;
  color: #909399;
}

.bar-count {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}

.chart-legend {
  display: flex;
  justify-content: center;
  gap: 32px;
  margin-top: 24px;
  padding-top: 16px;
  border-top: 1px solid #ebeef5;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: #606266;
}

.legend-color {
  width: 16px;
  height: 16px;
  border-radius: 3px;
}

.legend-color.estimated {
  background: #409eff;
}

.legend-color.actual {
  background: #67c23a;
}

/* 空状态 */
.empty-state {
  text-align: center;
  padding: 40px;
  color: #909399;
  font-size: 14px;
}

/* 完成率颜色 */
.high {
  color: #67c23a !important;
}

.medium {
  color: #e6a23c !important;
}

.low {
  color: #f56c6c !important;
}

/* 响应式 */
@media (max-width: 1200px) {
  .stat-cards {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .filter-bar {
    flex-direction: column;
    gap: 12px;
    align-items: stretch;
  }

  .stat-cards {
    grid-template-columns: 1fr;
  }

  .member-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }

  .member-summary {
    flex-wrap: wrap;
  }

  .task-item {
    flex-direction: column;
    align-items: flex-start;
    gap: 4px;
  }

  .task-hours {
    text-align: left;
  }

  .chart-bars {
    padding: 0;
  }

  .bars {
    gap: 8px;
  }

  .bar {
    width: 28px;
  }
}
</style>
