<template>
  <div class="kanban-view">
    <div v-for="column in columns" :key="column.status" class="kanban-column">
      <div class="column-header" :style="{ borderColor: column.color }">
        <span class="column-title">{{ column.label }}</span>
        <span class="column-count">{{ getTasksByStatus(column.status).length }}</span>
      </div>
      <div class="column-body" @dragover.prevent @drop="onDrop($event, column.status)">
        <div
          v-for="task in getTasksByStatus(column.status)"
          :key="task.id"
          class="kanban-card"
          :style="{ borderLeftColor: task.color }"
          draggable="true"
          @dragstart="onDragStart($event, task)"
          @click="$emit('edit', task)"
        >
          <div class="card-header">
            <span class="card-title">{{ task.name }}</span>
            <span v-if="task.isMilestone" class="milestone-badge">里程碑</span>
          </div>
          <div class="card-dates">
            {{ task.startDate.slice(5) }} - {{ task.endDate.slice(5) }}
          </div>
          <div class="card-footer">
            <div class="progress-mini">
              <div class="progress-fill" :style="{ width: task.progress + '%' }" />
            </div>
            <span class="progress-text">{{ task.progress }}%</span>
            <span v-if="task.assigneeName" class="assignee">{{ task.assigneeName }}</span>
          </div>
        </div>
        <div v-if="getTasksByStatus(column.status).length === 0" class="empty-column">
          暂无任务
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  tasks: { type: Array, required: true },
  members: { type: Array, default: () => [] }
})

const emit = defineEmits(['edit', 'update'])

const columns = [
  { status: 'pending', label: '待开始', color: '#909399' },
  { status: 'progress', label: '进行中', color: '#409EFF' },
  { status: 'completed', label: '已完成', color: '#67C23A' },
  { status: 'delayed', label: '已延期', color: '#F56C6C' }
]

const tasksWithAssignee = computed(() => {
  return props.tasks.map(task => {
    const member = props.members.find(m => m.id === task.assigneeId)
    return { ...task, assigneeName: member?.name || '' }
  })
})

const getTasksByStatus = (status) => {
  return tasksWithAssignee.value.filter(t => t.status === status)
}

let draggedTask = null

const onDragStart = (e, task) => {
  draggedTask = task
  e.dataTransfer.effectAllowed = 'move'
}

const onDrop = (e, status) => {
  if (draggedTask && draggedTask.status !== status) {
    emit('update', draggedTask.id, { status })
  }
  draggedTask = null
}
</script>

<style scoped>
.kanban-view {
  display: flex;
  gap: 16px;
  padding: 16px;
  overflow-x: auto;
  min-height: 400px;
}

.kanban-column {
  flex: 0 0 280px;
  background: #f5f7fa;
  border-radius: 8px;
  display: flex;
  flex-direction: column;
}

.column-header {
  padding: 12px 16px;
  border-top: 3px solid;
  border-radius: 8px 8px 0 0;
  display: flex;
  justify-content: space-between;
  align-items: center;
  background: #fff;
}

.column-title {
  font-weight: 600;
  color: #303133;
}

.column-count {
  background: #e4e7ed;
  color: #606266;
  padding: 2px 8px;
  border-radius: 10px;
  font-size: 12px;
}

.column-body {
  flex: 1;
  padding: 12px;
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.kanban-card {
  background: #fff;
  border-radius: 6px;
  padding: 12px;
  border-left: 3px solid;
  box-shadow: 0 1px 3px rgba(0,0,0,0.1);
  cursor: pointer;
  transition: transform 0.2s, box-shadow 0.2s;
}

.kanban-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0,0,0,0.15);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: 8px;
}

.card-title {
  font-weight: 500;
  color: #303133;
  word-break: break-word;
}

.milestone-badge {
  background: #fef0f0;
  color: #f56c6c;
  font-size: 10px;
  padding: 2px 6px;
  border-radius: 3px;
  flex-shrink: 0;
}

.card-dates {
  font-size: 12px;
  color: #909399;
  margin-bottom: 8px;
}

.card-footer {
  display: flex;
  align-items: center;
  gap: 8px;
}

.progress-mini {
  flex: 1;
  height: 4px;
  background: #e4e7ed;
  border-radius: 2px;
  overflow: hidden;
}

.progress-fill {
  height: 100%;
  background: #409eff;
  transition: width 0.3s;
}

.progress-text {
  font-size: 11px;
  color: #909399;
  min-width: 30px;
}

.assignee {
  font-size: 11px;
  color: #606266;
  background: #f0f2f5;
  padding: 2px 6px;
  border-radius: 3px;
}

.empty-column {
  text-align: center;
  color: #c0c4cc;
  padding: 20px;
  font-size: 13px;
}
</style>
