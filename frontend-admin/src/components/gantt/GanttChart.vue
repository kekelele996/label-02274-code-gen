<template>
  <div class="gantt-chart">
    <!-- 工具栏 -->
    <div class="gantt-toolbar">
      <div class="toolbar-left">
        <GSelect
          v-model="currentProjectId"
          :options="projectOptions"
          placeholder="选择项目"
          style="width: 180px"
          @change="onProjectChange"
        />
        <div class="view-type-btns">
          <button
            v-for="vt in viewTypes"
            :key="vt.value"
            :class="{ active: currentViewType === vt.value }"
            :title="vt.label"
            @click="currentViewType = vt.value"
          >
            {{ vt.icon }}
          </button>
        </div>
        <div v-if="currentViewType === 'gantt'" class="view-mode-btns">
          <button
            v-for="mode in viewModes"
            :key="mode.value"
            :class="{ active: viewMode === mode.value }"
            @click="viewMode = mode.value"
          >
            {{ mode.label }}
          </button>
        </div>
        <div v-if="currentViewType === 'gantt'" class="zoom-btns">
          <button title="缩小" @click="zoomOut">
            −
          </button>
          <span>{{ Math.round(zoomLevel * 100) }}%</span>
          <button title="放大" @click="zoomIn">
            +
          </button>
        </div>
      </div>
      <div class="toolbar-center">
        <GInput v-model="searchText" placeholder="搜索任务..." style="width: 160px" />
        <GSelect
          v-model="filterStatus"
          :options="statusOptions"
          placeholder="状态筛选"
          style="width: 120px"
        />
      </div>
      <div class="toolbar-right">
        <GButton type="primary" @click="showTaskDialog()">
          + 添加任务
        </GButton>
      </div>
    </div>

    <!-- 视图内容 -->
    <template v-if="currentProjectId">
      <!-- 甘特图视图 -->
      <div v-if="currentViewType === 'gantt'" class="gantt-body">
        <div class="gantt-wrapper">
          <!-- 左侧任务列表 -->
          <div class="gantt-left">
            <div class="task-header">
              <div class="col-name">
                任务名称
              </div>
              <div class="col-date">
                开始
              </div>
              <div class="col-date">
                结束
              </div>
              <div class="col-progress">
                进度
              </div>
              <div class="col-action">
                操作
              </div>
            </div>
            <div ref="taskListRef" class="task-list" @scroll="onLeftScroll">
              <div
                v-for="task in filteredTasks"
                :key="task.id"
                class="task-row"
                :class="{
                  'is-child': task.level > 0,
                  'is-selected': selectedTaskId === task.id,
                  'is-milestone': task.isMilestone
                }"
                :style="{ paddingLeft: task.level * 20 + 12 + 'px' }"
                @click="selectedTaskId = task.id"
              >
                <div class="col-name">
                  <span v-if="task.isMilestone" class="milestone-icon">◆</span>
                  <span class="task-name" :title="task.name">{{ task.name }}</span>
                </div>
                <div class="col-date">
                  {{ task.startDate.slice(5) }}
                </div>
                <div class="col-date">
                  {{ task.endDate.slice(5) }}
                </div>
                <div class="col-progress">
                  <div class="progress-bar">
                    <div class="progress-fill" :style="{ width: task.progress + '%' }" />
                  </div>
                  <span>{{ task.progress }}%</span>
                </div>
                <div class="col-action">
                  <button class="btn-icon" title="编辑" @click.stop="showTaskDialog(task)">
                    ✎
                  </button>
                  <button class="btn-icon danger" title="删除" @click.stop="confirmDelete(task.id)">
                    ✕
                  </button>
                </div>
              </div>
            </div>
          </div>

          <!-- 右侧时间轴 -->
          <div class="gantt-right">
            <div ref="timelineHeaderRef" class="timeline-header">
              <div
                v-for="(date, index) in timelineDates"
                :key="index"
                class="timeline-cell"
                :class="{
                  'is-weekend': isWeekendDay(date),
                  'is-today': isTodayDate(date)
                }"
                :style="{ width: cellWidth + 'px' }"
              >
                {{ formatDateLabel(date) }}
              </div>
            </div>
            <div ref="timelineBodyRef" class="timeline-body" @scroll="onRightScroll">
              <!-- 网格背景 -->
              <div class="grid-bg">
                <div
                  v-for="(date, index) in timelineDates"
                  :key="'g' + index"
                  class="grid-col"
                  :class="{ 'is-weekend': isWeekendDay(date) }"
                  :style="{ width: cellWidth + 'px' }"
                />
              </div>
              <!-- 今日线 -->
              <div v-if="todayPosition >= 0" class="today-line" :style="{ left: todayPosition + 'px' }" />
              <!-- 任务条 -->
              <div
                v-for="task in filteredTasks"
                :key="task.id"
                class="timeline-row"
                :class="{ 'is-selected': selectedTaskId === task.id }"
              >
                <div
                  class="task-bar"
                  :class="{ 'is-milestone': task.isMilestone }"
                  :style="getTaskBarStyle(task)"
                  @mousedown="startDrag($event, task, 'move')"
                  @click="selectedTaskId = task.id"
                >
                  <template v-if="!task.isMilestone">
                    <div class="bar-progress" :style="{ width: task.progress + '%' }" />
                    <span class="bar-label">{{ task.name }}</span>
                    <div class="resize-handle left" @mousedown.stop="startDrag($event, task, 'left')" />
                    <div class="resize-handle right" @mousedown.stop="startDrag($event, task, 'right')" />
                  </template>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 看板视图 -->
      <KanbanView
        v-else-if="currentViewType === 'kanban'"
        :tasks="filteredTasks"
        :members="store.members.value"
        @edit="showTaskDialog"
        @update="store.updateTask"
      />

      <!-- 工作负载视图 -->
      <WorkloadView
        v-else-if="currentViewType === 'workload'"
        :tasks="allTasks"
        :members="store.members.value"
      />
    </template>
    <div v-else class="empty-state">
      请选择一个项目
    </div>

    <!-- 任务编辑弹窗 -->
    <GDialog v-model:visible="taskDialogVisible" :title="editingTask ? '编辑任务' : '添加任务'" width="560px">
      <div class="form-item">
        <label>任务名称 *</label>
        <GInput v-model="taskForm.name" placeholder="请输入任务名称" />
      </div>
      <div class="form-row">
        <div class="form-item">
          <label>父任务</label>
          <GSelect v-model="taskForm.parentId" :options="parentOptions" placeholder="无" />
        </div>
        <div class="form-item">
          <label>负责人</label>
          <GSelect v-model="taskForm.assigneeId" :options="memberOptions" placeholder="未分配" />
        </div>
      </div>
      <div class="form-row">
        <div class="form-item">
          <label>开始日期 *</label>
          <GDatePicker v-model="taskForm.startDate" />
        </div>
        <div class="form-item">
          <label>结束日期 *</label>
          <GDatePicker v-model="taskForm.endDate" />
        </div>
      </div>
      <div class="form-item">
        <label>进度</label>
        <GSlider v-model="taskForm.progress" />
      </div>
      <div class="form-row">
        <div class="form-item">
          <label>预估工时（小时）</label>
          <GInput
            v-model.number="taskForm.estimatedHours"
            type="number"
            placeholder="请输入预估工时"
            min="0"
          />
        </div>
        <div class="form-item">
          <label>实际工时（小时）</label>
          <GInput
            v-model.number="taskForm.actualHours"
            type="number"
            placeholder="请输入实际工时"
            min="0"
          />
        </div>
      </div>
      <div class="form-row">
        <div class="form-item">
          <label>里程碑</label>
          <label class="switch">
            <input v-model="taskForm.isMilestone" type="checkbox">
            <span class="slider" />
          </label>
        </div>
        <div class="form-item">
          <label>颜色</label>
          <GColorPicker v-model="taskForm.color" />
        </div>
        <div class="form-item">
          <label>状态</label>
          <GSelect v-model="taskForm.status" :options="taskStatusOptions" />
        </div>
      </div>
      <template #footer>
        <GButton @click="taskDialogVisible = false">
          取消
        </GButton>
        <GButton type="primary" @click="saveTask">
          保存
        </GButton>
      </template>
    </GDialog>

    <!-- 确认删除弹窗 -->
    <GDialog v-model:visible="deleteDialogVisible" title="确认删除" width="360px">
      <p>确定要删除这个任务吗？子任务也会被一并删除。</p>
      <template #footer>
        <GButton @click="deleteDialogVisible = false">
          取消
        </GButton>
        <GButton type="danger" @click="doDelete">
          删除
        </GButton>
      </template>
    </GDialog>

    <!-- 隐藏的文件输入 -->
    <input
      ref="fileInput"
      type="file"
      accept=".json"
      style="display:none"
      @change="handleImport"
    >
  </div>
</template>

<script setup>
import { ref, reactive, computed, watch, onMounted, onUnmounted } from 'vue'
import { useRoute, useRouter } from '@/router'
import { useStore } from '@/store'
import { formatDate, formatShortDate, isWeekend, isToday, daysBetween, addDays, generateDateRange } from '@/utils/date'
import { GInput, GButton, GSelect, GDatePicker, GSlider, GDialog, GColorPicker } from '@/components/ui'
import KanbanView from './KanbanView.vue'
import WorkloadView from './WorkloadView.vue'

const route = useRoute()
const router = useRouter()
const store = useStore()

// 状态
const currentProjectId = ref('')
const currentViewType = ref('gantt')
const viewMode = ref('day')
const zoomLevel = ref(1)
const searchText = ref('')
const filterStatus = ref('')
const selectedTaskId = ref('')

// 视图类型
const viewTypes = [
  { label: '甘特图', value: 'gantt', icon: '📊' },
  { label: '看板', value: 'kanban', icon: '📋' },
  { label: '工作负载', value: 'workload', icon: '👥' }
]// 弹窗状态
const taskDialogVisible = ref(false)
const editingTask = ref(null)
const deleteDialogVisible = ref(false)
const deleteTaskId = ref('')

// Refs
const taskListRef = ref(null)
const timelineBodyRef = ref(null)
const timelineHeaderRef = ref(null)
const fileInput = ref(null)

// 表单
const taskForm = reactive({
  name: '', parentId: null, startDate: '', endDate: '',
  progress: 0, isMilestone: false, color: '#409EFF', status: 'pending',
  assigneeId: null, estimatedHours: 0, actualHours: 0
})

// 配置
const viewModes = [
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' }
]
const baseCellWidth = { day: 50, week: 100, month: 140 }
const statusOptions = [
  { label: '全部', value: '' },
  { label: '待开始', value: 'pending' },
  { label: '进行中', value: 'progress' },
  { label: '已完成', value: 'completed' },
  { label: '已延期', value: 'delayed' }
]
const taskStatusOptions = statusOptions.slice(1)

// 计算属性
const projectOptions = computed(() =>
  store.projects.value.map(p => ({ label: p.name, value: p.id }))
)

const currentProject = computed(() => store.getProject(currentProjectId.value))

const cellWidth = computed(() => Math.round(baseCellWidth[viewMode.value] * zoomLevel.value))

const allTasks = computed(() => {
  if (!currentProjectId.value) return []
  const tasks = store.getTasksByProject(currentProjectId.value)
  const result = []
  const addWithChildren = (parentId, level) => {
    const children = tasks.filter(t => t.parentId === parentId)
    children.forEach(task => {
      result.push({ ...task, level })
      addWithChildren(task.id, level + 1)
    })
  }
  addWithChildren(null, 0)
  return result
})

const filteredTasks = computed(() => {
  let tasks = allTasks.value
  if (searchText.value) {
    const kw = searchText.value.toLowerCase()
    tasks = tasks.filter(t => t.name.toLowerCase().includes(kw))
  }
  if (filterStatus.value) {
    tasks = tasks.filter(t => t.status === filterStatus.value)
  }
  return tasks
})

const parentOptions = computed(() => {
  const tasks = store.getTasksByProject(currentProjectId.value)
  const opts = [{ label: '无', value: null }]
  tasks.forEach(t => {
    if (!editingTask.value || (t.id !== editingTask.value.id && t.parentId !== editingTask.value.id)) {
      opts.push({ label: t.name, value: t.id })
    }
  })
  return opts
})

const memberOptions = computed(() => {
  const opts = [{ label: '未分配', value: null }]
  store.members.value.forEach(m => {
    opts.push({ label: m.name, value: m.id })
  })
  return opts
})

const timelineDates = computed(() => {
  if (!currentProject.value) return []
  const start = new Date(currentProject.value.startDate)
  const end = new Date(currentProject.value.endDate)
  start.setDate(start.getDate() - 3)
  end.setDate(end.getDate() + 7)
  return generateDateRange(start, end)
})

const timelineWidth = computed(() => timelineDates.value.length * cellWidth.value)
const timelineStart = computed(() => timelineDates.value[0])

const todayPosition = computed(() => {
  if (!timelineStart.value) return -1
  const today = new Date()
  const diff = daysBetween(timelineStart.value, today)
  if (diff < 0 || diff > timelineDates.value.length) return -1
  return diff * cellWidth.value + cellWidth.value / 2
})

// 辅助函数
const isWeekendDay = (date) => isWeekend(date)
const isTodayDate = (date) => isToday(date)
const formatDateLabel = (date) => {
  if (viewMode.value === 'month') return `${date.getFullYear()}/${date.getMonth() + 1}`
  return formatShortDate(date)
}

const getTaskStartX = (task) => {
  if (!timelineStart.value) return 0
  return daysBetween(timelineStart.value, task.startDate) * cellWidth.value
}

const getTaskEndX = (task) => {
  if (!timelineStart.value) return 0
  return (daysBetween(timelineStart.value, task.endDate) + 1) * cellWidth.value
}

const getTaskBarStyle = (task) => {
  const left = getTaskStartX(task)
  const width = task.isMilestone ? 16 : Math.max(getTaskEndX(task) - left, cellWidth.value)
  return { left: left + 'px', width: width + 'px', backgroundColor: task.color }
}

// 滚动同步
const onLeftScroll = (e) => {
  if (timelineBodyRef.value) timelineBodyRef.value.scrollTop = e.target.scrollTop
}
const onRightScroll = (e) => {
  if (taskListRef.value) taskListRef.value.scrollTop = e.target.scrollTop
  if (timelineHeaderRef.value) timelineHeaderRef.value.scrollLeft = e.target.scrollLeft
}

// 缩放
const zoomIn = () => { if (zoomLevel.value < 2) zoomLevel.value = Math.min(2, zoomLevel.value + 0.2) }
const zoomOut = () => { if (zoomLevel.value > 0.6) zoomLevel.value = Math.max(0.6, zoomLevel.value - 0.2) }

// 拖拽
const startDrag = (e, task, type) => {
  if (task.isMilestone && type !== 'move') return
  e.preventDefault()
  const startX = e.clientX
  const originalStart = task.startDate
  const originalEnd = task.endDate

  const onMove = (moveEvent) => {
    const deltaX = moveEvent.clientX - startX
    const deltaDays = Math.round(deltaX / cellWidth.value)
    if (deltaDays === 0) return
    let updates = {}
    if (type === 'move') {
      updates = { startDate: addDays(originalStart, deltaDays), endDate: addDays(originalEnd, deltaDays) }
    } else if (type === 'left') {
      const newStart = addDays(originalStart, deltaDays)
      if (new Date(newStart) < new Date(originalEnd)) updates = { startDate: newStart }
    } else if (type === 'right') {
      const newEnd = addDays(originalEnd, deltaDays)
      if (new Date(newEnd) > new Date(originalStart)) updates = { endDate: newEnd }
    }
    if (Object.keys(updates).length) store.updateTask(task.id, updates)
  }

  const onUp = () => {
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}

// 任务弹窗
const showTaskDialog = (task = null) => {
  editingTask.value = task
  if (task) {
    Object.assign(taskForm, {
      name: task.name, parentId: task.parentId, startDate: task.startDate,
      endDate: task.endDate, progress: task.progress, isMilestone: task.isMilestone,
      color: task.color, status: task.status, assigneeId: task.assigneeId || null,
      estimatedHours: task.estimatedHours || 0, actualHours: task.actualHours || 0
    })
  } else {
    Object.assign(taskForm, {
      name: '', parentId: null, startDate: formatDate(new Date()),
      endDate: formatDate(new Date()), progress: 0, isMilestone: false,
      color: '#409EFF', status: 'pending', assigneeId: null, estimatedHours: 0, actualHours: 0
    })
  }
  taskDialogVisible.value = true
}

const saveTask = () => {
  if (!taskForm.name || !taskForm.startDate || !taskForm.endDate) {
    window.$message?.warning('请填写必填项')
    return
  }
  // 日期有效性校验
  const start = new Date(taskForm.startDate)
  const end = new Date(taskForm.endDate)
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    window.$message?.warning('请输入有效的日期')
    return
  }
  if (start > end) {
    window.$message?.warning('开始日期不能晚于结束日期')
    return
  }
  // 检查日期是否在项目范围内
  if (currentProject.value) {
    const projectStart = new Date(currentProject.value.startDate)
    const projectEnd = new Date(currentProject.value.endDate)
    if (start < projectStart || end > projectEnd) {
      window.$message?.warning('任务日期应在项目时间范围内')
      return
    }
  }
  const data = { ...taskForm, projectId: currentProjectId.value }
  if (editingTask.value) {
    store.updateTask(editingTask.value.id, data)
    window.$message?.success('任务更新成功')
  } else {
    store.addTask(data)
    window.$message?.success('任务添加成功')
  }
  taskDialogVisible.value = false
}

// 删除
const confirmDelete = (id) => {
  deleteTaskId.value = id
  deleteDialogVisible.value = true
}

const doDelete = () => {
  store.deleteTask(deleteTaskId.value)
  if (selectedTaskId.value === deleteTaskId.value) selectedTaskId.value = ''
  window.$message?.success('任务删除成功')
  deleteDialogVisible.value = false
}

// 导入导出
const exportData = () => {
  if (!currentProjectId.value) return
  const project = store.getProject(currentProjectId.value)
  const tasks = store.getTasksByProject(currentProjectId.value)
  const deps = store.getDependencies(currentProjectId.value)
  const data = { version: '1.0', exportDate: new Date().toISOString(), project, tasks, dependencies: deps }
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${project.name}_${formatDate(new Date())}.json`
  a.click()
  URL.revokeObjectURL(url)
  window.$message?.success('导出成功')
}

const triggerImport = () => fileInput.value?.click()

const handleImport = (e) => {
  const file = e.target.files?.[0]
  if (!file) return
  const reader = new FileReader()
  reader.onload = (ev) => {
    try {
      const data = JSON.parse(ev.target.result)
      if (!data.project || !data.tasks) throw new Error('无效格式')
      const newProject = store.addProject({
        name: data.project.name + ' (导入)', description: data.project.description,
        startDate: data.project.startDate, endDate: data.project.endDate, status: data.project.status
      })
      const taskIdMap = {}
      data.tasks.forEach(task => {
        const newTask = store.addTask({
          projectId: newProject.id, name: task.name, startDate: task.startDate, endDate: task.endDate,
          progress: task.progress, status: task.status, isMilestone: task.isMilestone, color: task.color, parentId: null
        })
        taskIdMap[task.id] = newTask.id
      })
      data.tasks.forEach(task => {
        if (task.parentId && taskIdMap[task.parentId]) {
          store.updateTask(taskIdMap[task.id], { parentId: taskIdMap[task.parentId] })
        }
      })
      if (data.dependencies) {
        data.dependencies.forEach(dep => {
          if (taskIdMap[dep.fromTaskId] && taskIdMap[dep.toTaskId]) {
            store.addDependency(taskIdMap[dep.fromTaskId], taskIdMap[dep.toTaskId], dep.type)
          }
        })
      }
      currentProjectId.value = newProject.id
      window.$message?.success('导入成功')
    } catch (err) {
      window.$message?.error('导入失败: ' + err.message)
    }
  }
  reader.readAsText(file)
  e.target.value = ''
}

const resetData = () => {
  store.resetData()
  currentProjectId.value = store.projects.value[0]?.id || ''
  selectedTaskId.value = ''
  window.$message?.success('数据已重置')
}

const onProjectChange = (id) => {
  selectedTaskId.value = ''
  router.replace(`/gantt/${id}`)
}

// 键盘快捷键
const handleKeydown = (e) => {
  const mod = e.ctrlKey || e.metaKey
  if (mod && e.key === 'n') { e.preventDefault(); showTaskDialog() }
  if (e.key === 'Delete' && selectedTaskId.value && !e.target.matches('input, textarea')) {
    confirmDelete(selectedTaskId.value)
  }
  if (e.key === '+' || e.key === '=') zoomIn()
  if (e.key === '-') zoomOut()
  if (e.key === 'Escape') {
    taskDialogVisible.value = false
    deleteDialogVisible.value = false
  }
}

// 初始化
onMounted(() => {
  const projectId = route.params.value.projectId
  if (projectId) currentProjectId.value = projectId
  else if (store.projects.value.length > 0) currentProjectId.value = store.projects.value[0].id
  document.addEventListener('keydown', handleKeydown)
})

onUnmounted(() => {
  document.removeEventListener('keydown', handleKeydown)
})

watch(() => route.params.value.projectId, (newId) => {
  if (newId && newId !== currentProjectId.value) {
    currentProjectId.value = newId
    selectedTaskId.value = ''
  }
})
</script>

<style scoped>
.gantt-chart { height: 100%; display: flex; flex-direction: column; gap: 16px; }

/* 视图类型按钮 */
.view-type-btns {
  display: flex;
  gap: 4px;
  margin-right: 8px;
}
.view-type-btns button {
  padding: 6px 10px;
  border: 1px solid #dcdfe6;
  background: #fff;
  cursor: pointer;
  font-size: 14px;
  border-radius: 4px;
  transition: all 0.2s;
}
.view-type-btns button:hover {
  border-color: #409eff;
}
.view-type-btns button.active {
  background: #409eff;
  border-color: #409eff;
}/* 工具栏 */
.gantt-toolbar {
  display: flex; justify-content: space-between; align-items: center; flex-wrap: wrap; gap: 12px;
  padding: 16px; background: #fff; border-radius: 8px; box-shadow: 0 2px 8px rgba(0,0,0,0.06);
}
.toolbar-left, .toolbar-center, .toolbar-right { display: flex; gap: 8px; align-items: center; }
.view-mode-btns, .zoom-btns { display: flex; align-items: center; }
.view-mode-btns button, .zoom-btns button {
  padding: 6px 12px; border: 1px solid #dcdfe6; background: #fff; cursor: pointer; font-size: 13px;
}
.view-mode-btns button:first-child { border-radius: 4px 0 0 4px; }
.view-mode-btns button:last-child { border-radius: 0 4px 4px 0; }
.view-mode-btns button:not(:last-child) { border-right: none; }
.view-mode-btns button.active { background: #409eff; color: #fff; border-color: #409eff; }
.zoom-btns { gap: 4px; margin-left: 8px; }
.zoom-btns button { width: 28px; height: 28px; border-radius: 4px; padding: 0; }
.zoom-btns span { font-size: 12px; color: #606266; min-width: 40px; text-align: center; }

/* 甘特图主体 */
.gantt-body {
  flex: 1; overflow: hidden; background: #fff; border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.06); display: flex; flex-direction: column; position: relative;
}
.gantt-wrapper { display: flex; flex: 1; overflow: hidden; }

/* 左侧任务列表 */
.gantt-left { width: 480px; flex-shrink: 0; border-right: 2px solid #ebeef5; display: flex; flex-direction: column; }
.task-header {
  display: flex; height: 44px; background: #fafafa; border-bottom: 1px solid #ebeef5;
  font-weight: 600; font-size: 13px; color: #606266;
}
.task-header > div { display: flex; align-items: center; padding: 0 8px; border-right: 1px solid #ebeef5; }
.task-header > div:last-child { border-right: none; }
.task-list { flex: 1; overflow-y: auto; }
.task-row {
  display: flex; height: 40px; border-bottom: 1px solid #ebeef5; cursor: pointer; transition: background 0.2s;
}
.task-row:hover { background: #f5f7fa; }
.task-row.is-child { background: #fafcff; }
.task-row.is-selected { background: #ecf5ff; border-left: 3px solid #409eff; }
.task-row.is-milestone { background: linear-gradient(90deg, #fef0f0 0%, transparent 100%); }
.task-row > div { display: flex; align-items: center; padding: 0 8px; font-size: 13px; color: #606266; }
.col-name { flex: 1; min-width: 140px; gap: 4px; }
.col-date { width: 70px; font-size: 12px; color: #909399; }
.col-progress { width: 90px; gap: 6px; }
.col-action { width: 80px; justify-content: center; }
.milestone-icon { color: #f56c6c; }
.task-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.progress-bar { flex: 1; height: 6px; background: #e4e7ed; border-radius: 3px; overflow: hidden; }
.progress-fill { height: 100%; background: #409eff; transition: width 0.3s; }
.col-progress span { font-size: 11px; color: #909399; min-width: 30px; }
.btn-icon {
  background: none; border: none; cursor: pointer; font-size: 14px; color: #909399;
  padding: 4px; border-radius: 4px; transition: all 0.2s;
}
.btn-icon:hover { background: #f0f0f0; color: #409eff; }
.btn-icon.danger:hover { color: #f56c6c; }

/* 右侧时间轴 */
.gantt-right { flex: 1; overflow: hidden; display: flex; flex-direction: column; }
.timeline-header {
  display: flex; height: 44px; background: #fafafa; border-bottom: 1px solid #ebeef5;
  overflow-x: auto; flex-shrink: 0;
}
.timeline-header::-webkit-scrollbar { display: none; }
.timeline-cell {
  flex-shrink: 0; display: flex; align-items: center; justify-content: center;
  border-right: 1px solid #ebeef5; font-size: 12px; color: #606266;
}
.timeline-cell.is-weekend { background: #fafcff; }
.timeline-cell.is-today { background: #fef0f0; color: #f56c6c; font-weight: 600; }
.timeline-body { flex: 1; overflow: auto; position: relative; }
.grid-bg { position: absolute; top: 0; left: 0; display: flex; height: 100%; pointer-events: none; }
.grid-col { flex-shrink: 0; border-right: 1px solid #ebeef5; }
.grid-col.is-weekend { background: rgba(250,252,255,0.5); }
.today-line { position: absolute; top: 0; bottom: 0; width: 2px; background: #f56c6c; z-index: 10; }
.today-label {
  position: absolute; top: 8px; left: 50%; transform: translateX(-50%);
  font-size: 11px; color: #fff; background: #f56c6c; padding: 3px 8px; border-radius: 4px;
  white-space: nowrap; box-shadow: 0 2px 4px rgba(245,108,108,0.3);
}
.timeline-row { height: 40px; position: relative; border-bottom: 1px solid #ebeef5; }
.timeline-row.is-selected { background: rgba(64,158,255,0.05); }
.task-bar {
  position: absolute; top: 8px; height: 24px; border-radius: 4px; cursor: move;
  display: flex; align-items: center; overflow: hidden;
  box-shadow: 0 1px 3px rgba(0,0,0,0.15); transition: box-shadow 0.2s, transform 0.2s;
}
.task-bar:hover { box-shadow: 0 2px 8px rgba(0,0,0,0.25); transform: translateY(-1px); }
.task-bar.is-milestone {
  width: 16px !important; height: 16px; top: 12px; border-radius: 2px; transform: rotate(45deg);
}
.task-bar.is-milestone:hover { transform: rotate(45deg) scale(1.1); }
.bar-progress {
  position: absolute; left: 0; top: 0; bottom: 0; background: rgba(255,255,255,0.3);
  border-radius: 4px 0 0 4px;
}
.bar-label {
  position: relative; z-index: 1; padding: 0 8px; font-size: 12px; color: #fff;
  white-space: nowrap; overflow: hidden; text-overflow: ellipsis; text-shadow: 0 1px 2px rgba(0,0,0,0.2);
}
.resize-handle {
  position: absolute; top: 0; bottom: 0; width: 8px; cursor: ew-resize; opacity: 0; transition: opacity 0.2s;
}
.resize-handle.left { left: 0; }
.resize-handle.right { right: 0; }
.task-bar:hover .resize-handle { opacity: 1; }
.resize-handle:hover { background: rgba(255,255,255,0.4); }

/* 空状态 */
.empty-state {
  flex: 1; display: flex; align-items: center; justify-content: center;
  color: #909399; font-size: 16px; background: #fff; border-radius: 8px;
}

/* 表单 */
.form-item { margin-bottom: 16px; }
.form-item label { display: block; margin-bottom: 6px; font-size: 13px; color: #606266; }
.form-row { display: flex; gap: 16px; }
.form-row .form-item { flex: 1; }
.dep-hint { padding: 12px; background: #f4f4f5; border-radius: 4px; font-size: 13px; color: #606266; }

/* 开关 */
.switch { position: relative; display: inline-block; width: 44px; height: 22px; }
.switch input { opacity: 0; width: 0; height: 0; }
.switch .slider {
  position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0;
  background: #dcdfe6; border-radius: 22px; transition: 0.3s;
}
.switch .slider:before {
  position: absolute; content: ""; height: 18px; width: 18px; left: 2px; bottom: 2px;
  background: #fff; border-radius: 50%; transition: 0.3s;
}
.switch input:checked + .slider { background: #409eff; }
.switch input:checked + .slider:before { transform: translateX(22px); }

/* 滚动条 */
.task-list::-webkit-scrollbar, .timeline-body::-webkit-scrollbar { width: 8px; height: 8px; }
.task-list::-webkit-scrollbar-track, .timeline-body::-webkit-scrollbar-track { background: #f5f7fa; border-radius: 4px; }
.task-list::-webkit-scrollbar-thumb, .timeline-body::-webkit-scrollbar-thumb { background: #c0c4cc; border-radius: 4px; }
.task-list::-webkit-scrollbar-thumb:hover, .timeline-body::-webkit-scrollbar-thumb:hover { background: #909399; }

/* 响应式 */
@media (max-width: 1200px) {
  .gantt-left { width: 420px; }
}
@media (max-width: 1024px) {
  .gantt-left { width: 360px; }
  .col-date { display: none; }
  .toolbar-center { order: 3; width: 100%; }
}
@media (max-width: 768px) {
  .gantt-toolbar { flex-direction: column; align-items: stretch; padding: 12px; gap: 8px; }
  .toolbar-left, .toolbar-center, .toolbar-right { width: 100%; flex-wrap: wrap; justify-content: center; }
  .gantt-left { width: 220px; }
  .col-progress { display: none; }
  .col-action { width: 60px; }
  .btn-icon { padding: 2px; font-size: 12px; }
  .view-mode-btns button { padding: 4px 8px; font-size: 12px; }
  .zoom-btns button { width: 24px; height: 24px; }
  .task-bar { height: 20px; top: 10px; }
  .bar-label { font-size: 10px; padding: 0 4px; }
}
@media (max-width: 480px) {
  .gantt-wrapper { flex-direction: column; }
  .gantt-left { width: 100%; max-height: 200px; border-right: none; border-bottom: 2px solid #ebeef5; }
  .gantt-right { flex: 1; min-height: 300px; }
  .task-header, .task-row { font-size: 12px; }
  .col-name { min-width: 100px; }
  .col-action { width: 50px; }
  .toolbar-left, .toolbar-right { gap: 4px; }
  .view-mode-btns { display: none; }
  .zoom-btns { margin-left: 0; }
}
</style>
