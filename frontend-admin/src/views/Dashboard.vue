<template>
  <div class="dashboard">
    <!-- 统计卡片 -->
    <div class="stat-cards">
      <div class="stat-card">
        <div class="stat-icon" style="background: #409EFF20; color: #409EFF">
          📁
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ projects.length }}
          </div>
          <div class="stat-label">
            项目总数
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #E6A23C20; color: #E6A23C">
          ⏳
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ progressCount }}
          </div>
          <div class="stat-label">
            进行中
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #67C23A20; color: #67C23A">
          ✓
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ completedCount }}
          </div>
          <div class="stat-label">
            已完成
          </div>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-icon" style="background: #F56C6C20; color: #F56C6C">
          ⚠
        </div>
        <div class="stat-info">
          <div class="stat-value">
            {{ delayedCount }}
          </div>
          <div class="stat-label">
            已延期
          </div>
        </div>
      </div>
    </div>

    <!-- 项目进度总览 -->
    <div class="card progress-overview">
      <div class="section-header">
        <h3>项目进度总览</h3>
      </div>
      <div class="progress-list">
        <div v-for="project in projectsWithStats" :key="project.id" class="progress-item">
          <div class="project-info">
            <span class="project-name" @click="goToGantt(project.id)">{{ project.name }}</span>
            <span class="status-tag" :class="'status-' + project.status">{{ statusText[project.status] }}</span>
          </div>
          <div class="progress-bar-wrapper">
            <div class="progress-bar">
              <div class="fill completed" :style="{ width: getWidth(project.stats, 'completed') }" />
              <div class="fill in-progress" :style="{ width: getWidth(project.stats, 'inProgress') }" />
              <div class="fill delayed" :style="{ width: getWidth(project.stats, 'delayed') }" />
            </div>
            <span class="progress-text">{{ project.stats.avgProgress }}%</span>
          </div>
          <div class="task-counts">
            <span class="completed">{{ project.stats.completed }} 完成</span>
            <span class="in-progress">{{ project.stats.inProgress }} 进行中</span>
            <span class="delayed">{{ project.stats.delayed }} 延期</span>
          </div>
        </div>
        <div v-if="projects.length === 0" class="empty">
          暂无项目
        </div>
      </div>
    </div>

    <!-- 项目列表 -->
    <div class="card project-list">
      <div class="section-header">
        <h3>项目列表</h3>
        <GButton type="primary" @click="showDialog()">
          + 新建项目
        </GButton>
      </div>
      <table class="project-table">
        <thead>
          <tr>
            <th>项目名称</th>
            <th>描述</th>
            <th>开始日期</th>
            <th>结束日期</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="project in projects" :key="project.id">
            <td><a @click="goToGantt(project.id)">{{ project.name }}</a></td>
            <td class="desc">
              {{ project.description }}
            </td>
            <td>{{ project.startDate }}</td>
            <td>{{ project.endDate }}</td>
            <td><span class="status-tag" :class="'status-' + project.status">{{ statusText[project.status] }}</span></td>
            <td class="actions">
              <button title="甘特图" @click="goToGantt(project.id)">
                📊
              </button>
              <button title="编辑" @click="showDialog(project)">
                ✎
              </button>
              <button title="删除" @click="confirmDelete(project.id)">
                ✕
              </button>
            </td>
          </tr>
        </tbody>
      </table>
    </div>

    <!-- 项目弹窗 -->
    <GDialog v-model:visible="dialogVisible" :title="editingProject ? '编辑项目' : '新建项目'" width="560px">
      <div class="form-item">
        <label>项目名称 *</label>
        <GInput v-model="form.name" placeholder="请输入项目名称" />
      </div>
      <div class="form-item">
        <label>描述</label>
        <GInput v-model="form.description" type="textarea" placeholder="请输入项目描述" />
      </div>
      <div class="form-row">
        <div class="form-item">
          <label>开始日期 *</label>
          <GDatePicker v-model="form.startDate" />
        </div>
        <div class="form-item">
          <label>结束日期 *</label>
          <GDatePicker v-model="form.endDate" />
        </div>
      </div>
      <div class="form-item">
        <label>状态</label>
        <GSelect v-model="form.status" :options="statusOptions" />
      </div>
      <template #footer>
        <GButton @click="dialogVisible = false">
          取消
        </GButton>
        <GButton type="primary" @click="saveProject">
          保存
        </GButton>
      </template>
    </GDialog>

    <!-- 删除确认 -->
    <GDialog v-model:visible="deleteDialogVisible" title="确认删除" width="360px">
      <p>确定要删除这个项目吗？所有任务也会被删除。</p>
      <template #footer>
        <GButton @click="deleteDialogVisible = false">
          取消
        </GButton>
        <GButton type="danger" @click="doDelete">
          删除
        </GButton>
      </template>
    </GDialog>
  </div>
</template>

<script setup>
import { ref, reactive, computed } from 'vue'
import { useRouter } from '@/router'
import { useStore } from '@/store'
import { formatDate } from '@/utils/date'
import { GButton, GInput, GSelect, GDatePicker, GDialog } from '@/components/ui'

const router = useRouter()
const store = useStore()

const projects = computed(() => store.projects.value)
const progressCount = computed(() => projects.value.filter(p => p.status === 'progress').length)
const completedCount = computed(() => projects.value.filter(p => p.status === 'completed').length)
const delayedCount = computed(() => projects.value.filter(p => p.status === 'delayed').length)

const projectsWithStats = computed(() =>
  projects.value.map(p => ({ ...p, stats: store.getProjectStats(p.id) }))
)

const statusText = { pending: '待开始', progress: '进行中', completed: '已完成', delayed: '已延期' }
const statusOptions = [
  { label: '待开始', value: 'pending' },
  { label: '进行中', value: 'progress' },
  { label: '已完成', value: 'completed' },
  { label: '已延期', value: 'delayed' }
]

const dialogVisible = ref(false)
const editingProject = ref(null)
const deleteDialogVisible = ref(false)
const deleteProjectId = ref('')

const form = reactive({ name: '', description: '', startDate: '', endDate: '', status: 'pending' })

const getWidth = (stats, type) => {
  if (stats.total === 0) return '0%'
  const count = type === 'completed' ? stats.completed : type === 'inProgress' ? stats.inProgress : stats.delayed
  return (count / stats.total * 100) + '%'
}

const showDialog = (project = null) => {
  editingProject.value = project
  if (project) {
    Object.assign(form, { name: project.name, description: project.description, startDate: project.startDate, endDate: project.endDate, status: project.status })
  } else {
    Object.assign(form, { name: '', description: '', startDate: formatDate(new Date()), endDate: formatDate(new Date()), status: 'pending' })
  }
  dialogVisible.value = true
}

const saveProject = () => {
  if (!form.name || !form.startDate || !form.endDate) {
    window.$message?.warning('请填写必填项')
    return
  }

  // 校验起止时间逻辑
  const startDate = new Date(form.startDate)
  const endDate = new Date(form.endDate)

  if (endDate < startDate) {
    window.$message?.error('结束日期不能早于开始日期')
    return
  }

  // 校验时间跨度（可选：限制最大跨度为2年）
  const maxDays = 365 * 2
  const diffDays = Math.ceil((endDate - startDate) / (1000 * 60 * 60 * 24))
  if (diffDays > maxDays) {
    window.$message?.error('项目时间跨度不能超过2年')
    return
  }

  if (editingProject.value) {
    store.updateProject(editingProject.value.id, { ...form })
    window.$message?.success('项目更新成功')
  } else {
    store.addProject({ ...form })
    window.$message?.success('项目创建成功')
  }
  dialogVisible.value = false
}

const confirmDelete = (id) => {
  deleteProjectId.value = id
  deleteDialogVisible.value = true
}

const doDelete = () => {
  store.deleteProject(deleteProjectId.value)
  window.$message?.success('项目删除成功')
  deleteDialogVisible.value = false
}

const goToGantt = (projectId) => router.push(`/gantt/${projectId}`)
</script>

<style scoped>
.dashboard { display: flex; flex-direction: column; gap: 24px; }

/* 统计卡片 */
.stat-cards { display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; }
.stat-card {
  background: #fff; border-radius: 8px; padding: 20px; display: flex; align-items: center; gap: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05); transition: transform 0.2s, box-shadow 0.2s;
}
.stat-card:hover { transform: translateY(-2px); box-shadow: 0 4px 12px rgba(0,0,0,0.1); }
.stat-icon { width: 56px; height: 56px; border-radius: 12px; display: flex; align-items: center; justify-content: center; font-size: 24px; }
.stat-value { font-size: 28px; font-weight: 600; color: #303133; }
.stat-label { font-size: 14px; color: #909399; margin-top: 4px; }

/* 卡片 */
.card { background: #fff; border-radius: 8px; padding: 20px; box-shadow: 0 2px 8px rgba(0,0,0,0.05); }
.section-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 16px; }
.section-header h3 { font-size: 16px; font-weight: 600; color: #303133; margin: 0; }

/* 进度总览 */
.progress-list { display: flex; flex-direction: column; gap: 16px; }
.progress-item { padding: 12px; background: #fafafa; border-radius: 8px; }
.project-info { display: flex; align-items: center; gap: 8px; margin-bottom: 8px; }
.project-name { font-weight: 500; color: #409eff; cursor: pointer; }
.project-name:hover { text-decoration: underline; }
.status-tag { padding: 2px 8px; border-radius: 4px; font-size: 12px; }
.status-pending { background: #f4f4f5; color: #909399; }
.status-progress { background: #fdf6ec; color: #e6a23c; }
.status-completed { background: #f0f9eb; color: #67c23a; }
.status-delayed { background: #fef0f0; color: #f56c6c; }
.progress-bar-wrapper { display: flex; align-items: center; gap: 12px; margin-bottom: 8px; }
.progress-bar { flex: 1; height: 8px; background: #e4e7ed; border-radius: 4px; overflow: hidden; display: flex; }
.progress-bar .fill { height: 100%; }
.progress-bar .completed { background: #67c23a; }
.progress-bar .in-progress { background: #e6a23c; }
.progress-bar .delayed { background: #f56c6c; }
.progress-text { font-size: 14px; font-weight: 600; color: #606266; min-width: 40px; }
.task-counts { display: flex; gap: 16px; font-size: 12px; }
.task-counts .completed { color: #67c23a; }
.task-counts .in-progress { color: #e6a23c; }
.task-counts .delayed { color: #f56c6c; }
.empty { text-align: center; color: #909399; padding: 40px; }

/* 项目表格 */
.project-table { width: 100%; border-collapse: collapse; }
.project-table th, .project-table td { padding: 12px; text-align: left; border-bottom: 1px solid #ebeef5; }
.project-table th { background: #fafafa; font-weight: 600; color: #606266; font-size: 13px; }
.project-table td { font-size: 14px; color: #606266; }
.project-table a { color: #409eff; cursor: pointer; }
.project-table a:hover { text-decoration: underline; }
.project-table .desc { max-width: 200px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.project-table .actions { display: flex; gap: 8px; }
.project-table .actions button { background: none; border: none; cursor: pointer; font-size: 14px; color: #909399; padding: 4px; }
.project-table .actions button:hover { color: #409eff; }

/* 表单 */
.form-item { margin-bottom: 16px; }
.form-item label { display: block; margin-bottom: 6px; font-size: 13px; color: #606266; }
.form-row { display: flex; gap: 16px; }
.form-row .form-item { flex: 1; }

@media (max-width: 768px) {
  .stat-cards { grid-template-columns: repeat(2, 1fr); }
  .project-table { font-size: 12px; }
  .project-table .desc { display: none; }
}
</style>
