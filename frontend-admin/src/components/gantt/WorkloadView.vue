<template>
  <div class="workload-view">
    <div class="workload-header">
      <h3>团队工作负载</h3>
      <div class="legend">
        <span class="legend-item"><span class="dot low" />轻松 (&lt;20h)</span>
        <span class="legend-item"><span class="dot normal" />正常 (20-40h)</span>
        <span class="legend-item"><span class="dot heavy" />繁忙 (&gt;40h)</span>
      </div>
    </div>

    <div class="workload-list">
      <div v-for="member in membersWithWorkload" :key="member.id" class="workload-item">
        <div class="member-info">
          <div class="avatar">
            {{ member.name.charAt(0) }}
          </div>
          <div class="member-details">
            <span class="member-name">{{ member.name }}</span>
            <span class="member-role">{{ roleLabels[member.role] || member.role }}</span>
          </div>
        </div>

        <div class="workload-bar-container">
          <div class="workload-bar" :class="getLoadLevel(member.totalHours)" :style="{ width: getBarWidth(member.totalHours) }">
            <span class="hours-label">{{ member.totalHours }}h</span>
          </div>
        </div>

        <div class="task-count">
          <span class="count">{{ member.taskCount }}</span>
          <span class="label">任务</span>
        </div>

        <div v-if="member.tasks.length > 0" class="task-list-mini">
          <div
            v-for="task in member.tasks.slice(0, 3)"
            :key="task.id"
            class="task-mini"
            :title="task.name"
          >
            <span class="task-dot" :style="{ background: task.color }" />
            <span class="task-name">{{ task.name }}</span>
          </div>
          <div v-if="member.tasks.length > 3" class="more-tasks">
            +{{ member.tasks.length - 3 }} 更多
          </div>
        </div>
      </div>

      <div v-if="membersWithWorkload.length === 0" class="empty-state">
        暂无团队成员数据
      </div>
    </div>

    <div v-if="unassignedTasks.length > 0" class="unassigned-section">
      <h4>未分配任务 ({{ unassignedTasks.length }})</h4>
      <div class="unassigned-list">
        <div v-for="task in unassignedTasks" :key="task.id" class="unassigned-task">
          <span class="task-dot" :style="{ background: task.color }" />
          <span>{{ task.name }}</span>
          <span class="task-hours">{{ task.estimatedHours || 0 }}h</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  members: { type: Array, required: true },
  tasks: { type: Array, required: true }
})

const roleLabels = {
  admin: '管理员',
  member: '成员',
  viewer: '访客'
}

const membersWithWorkload = computed(() => {
  return props.members.map(member => {
    const memberTasks = props.tasks.filter(t => t.assigneeId === member.id && t.status !== 'completed')
    const totalHours = memberTasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0)
    return {
      ...member,
      tasks: memberTasks,
      taskCount: memberTasks.length,
      totalHours
    }
  }).sort((a, b) => b.totalHours - a.totalHours)
})

const unassignedTasks = computed(() => {
  return props.tasks.filter(t => !t.assigneeId && t.status !== 'completed')
})

const getLoadLevel = (hours) => {
  if (hours < 20) return 'low'
  if (hours <= 40) return 'normal'
  return 'heavy'
}

const getBarWidth = (hours) => {
  const maxHours = 60
  const percentage = Math.min((hours / maxHours) * 100, 100)
  return percentage + '%'
}
</script>

<style scoped>
.workload-view {
  padding: 20px;
  background: #fff;
  border-radius: 8px;
}

.workload-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.workload-header h3 {
  margin: 0;
  color: #303133;
}

.legend {
  display: flex;
  gap: 16px;
  font-size: 12px;
  color: #606266;
}

.legend-item {
  display: flex;
  align-items: center;
  gap: 4px;
}

.dot {
  width: 8px;
  height: 8px;
  border-radius: 50%;
}

.dot.low { background: #67c23a; }
.dot.normal { background: #409eff; }
.dot.heavy { background: #f56c6c; }

.workload-list {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.workload-item {
  display: grid;
  grid-template-columns: 180px 1fr 80px 200px;
  gap: 16px;
  align-items: center;
  padding: 12px;
  background: #fafafa;
  border-radius: 8px;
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
  background: #409eff;
  color: #fff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 600;
}

.member-details {
  display: flex;
  flex-direction: column;
}

.member-name {
  font-weight: 500;
  color: #303133;
}

.member-role {
  font-size: 12px;
  color: #909399;
}

.workload-bar-container {
  height: 24px;
  background: #e4e7ed;
  border-radius: 12px;
  overflow: hidden;
}

.workload-bar {
  height: 100%;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: flex-end;
  padding-right: 8px;
  min-width: 40px;
  transition: width 0.3s;
}

.workload-bar.low { background: #67c23a; }
.workload-bar.normal { background: #409eff; }
.workload-bar.heavy { background: #f56c6c; }

.hours-label {
  color: #fff;
  font-size: 12px;
  font-weight: 500;
}

.task-count {
  text-align: center;
}

.task-count .count {
  display: block;
  font-size: 20px;
  font-weight: 600;
  color: #303133;
}

.task-count .label {
  font-size: 12px;
  color: #909399;
}

.task-list-mini {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.task-mini {
  display: flex;
  align-items: center;
  gap: 6px;
  font-size: 12px;
  color: #606266;
}

.task-dot {
  width: 6px;
  height: 6px;
  border-radius: 50%;
  flex-shrink: 0;
}

.task-mini .task-name {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.more-tasks {
  font-size: 11px;
  color: #909399;
  padding-left: 12px;
}

.empty-state {
  text-align: center;
  color: #c0c4cc;
  padding: 40px;
}

.unassigned-section {
  margin-top: 24px;
  padding-top: 24px;
  border-top: 1px solid #ebeef5;
}

.unassigned-section h4 {
  margin: 0 0 12px;
  color: #606266;
  font-size: 14px;
}

.unassigned-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.unassigned-task {
  display: flex;
  align-items: center;
  gap: 6px;
  padding: 6px 12px;
  background: #fef0f0;
  border-radius: 4px;
  font-size: 12px;
  color: #606266;
}

.task-hours {
  color: #909399;
  margin-left: 4px;
}

@media (max-width: 768px) {
  .workload-item {
    grid-template-columns: 1fr;
    gap: 12px;
  }

  .task-list-mini {
    display: none;
  }
}
</style>
