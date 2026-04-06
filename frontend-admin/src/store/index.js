/**
 * 简单的响应式状态管理（不使用 Pinia）
 */
import { reactive, computed } from 'vue'
import { generateId } from '@/utils/id'
import { formatDate, addDays } from '@/utils/date'
import storage from '@/utils/storage'

// 获取初始示例数据
const getInitialData = () => {
  const today = new Date()
  const todayStr = formatDate(today)

  return {
    // 用户/团队成员
    members: [
      { id: 'm1', name: '张三', email: 'zhangsan@example.com', role: 'admin', avatar: '' },
      { id: 'm2', name: '李四', email: 'lisi@example.com', role: 'member', avatar: '' },
      { id: 'm3', name: '王五', email: 'wangwu@example.com', role: 'member', avatar: '' }
    ],
    projects: [
      {
        id: 'p1',
        name: '网站重构项目',
        description: '公司官网全面升级改版',
        startDate: addDays(todayStr, -5),
        endDate: addDays(todayStr, 25),
        status: 'progress',
        createdAt: new Date().toISOString(),
        ownerId: 'm1'
      }
    ],
    tasks: [
      {
        id: 't1', projectId: 'p1', parentId: null, name: '需求分析',
        startDate: addDays(todayStr, -5), endDate: addDays(todayStr, -2),
        progress: 100, status: 'completed', isMilestone: false, color: '#409EFF', order: 1,
        assigneeId: 'm1', estimatedHours: 24, actualHours: 22
      },
      {
        id: 't2', projectId: 'p1', parentId: null, name: 'UI设计',
        startDate: addDays(todayStr, -1), endDate: addDays(todayStr, 5),
        progress: 60, status: 'progress', isMilestone: false, color: '#67C23A', order: 2,
        assigneeId: 'm2', estimatedHours: 40, actualHours: 25
      },
      {
        id: 't3', projectId: 'p1', parentId: 't2', name: '首页设计',
        startDate: addDays(todayStr, -1), endDate: addDays(todayStr, 2),
        progress: 80, status: 'progress', isMilestone: false, color: '#67C23A', order: 3,
        assigneeId: 'm2', estimatedHours: 16, actualHours: 12
      },
      {
        id: 't4', projectId: 'p1', parentId: 't2', name: '内页设计',
        startDate: addDays(todayStr, 2), endDate: addDays(todayStr, 5),
        progress: 30, status: 'progress', isMilestone: false, color: '#67C23A', order: 4,
        assigneeId: 'm3', estimatedHours: 24, actualHours: 8
      },
      {
        id: 't5', projectId: 'p1', parentId: null, name: '前端开发',
        startDate: addDays(todayStr, 6), endDate: addDays(todayStr, 18),
        progress: 0, status: 'pending', isMilestone: false, color: '#E6A23C', order: 5,
        assigneeId: 'm1', estimatedHours: 80, actualHours: 0
      },
      {
        id: 't6', projectId: 'p1', parentId: null, name: '设计评审',
        startDate: addDays(todayStr, 5), endDate: addDays(todayStr, 5),
        progress: 0, status: 'pending', isMilestone: true, color: '#F56C6C', order: 6,
        assigneeId: null, estimatedHours: 2, actualHours: 0
      },
      {
        id: 't7', projectId: 'p1', parentId: null, name: '项目上线',
        startDate: addDays(todayStr, 25), endDate: addDays(todayStr, 25),
        progress: 0, status: 'pending', isMilestone: true, color: '#F56C6C', order: 7,
        assigneeId: null, estimatedHours: 4, actualHours: 0
      }
    ],
    dependencies: [
      { id: 'd1', fromTaskId: 't1', toTaskId: 't2', type: 'FS' },
      { id: 'd2', fromTaskId: 't2', toTaskId: 't5', type: 'FS' },
      { id: 'd3', fromTaskId: 't4', toTaskId: 't6', type: 'FS' }
    ],
    // 任务评论
    comments: [
      { id: 'c1', taskId: 't2', memberId: 'm1', content: '设计稿需要在周五前完成评审', createdAt: new Date().toISOString() }
    ],
    // 通知
    notifications: []
  }
}

// 加载数据
const loadData = () => {
  const saved = storage.get()
  if (saved) {
    // 确保新字段存在
    if (!saved.members) saved.members = getInitialData().members
    if (!saved.comments) saved.comments = []
    if (!saved.notifications) saved.notifications = []
    // 确保任务有工时字段
    if (saved.tasks) {
      saved.tasks = saved.tasks.map(task => ({
        ...task,
        estimatedHours: task.estimatedHours || 0,
        actualHours: task.actualHours || 0
      }))
    }
    return saved
  }
  return getInitialData()
}

// 创建响应式状态
const state = reactive(loadData())

// 保存数据
const saveData = () => {
  storage.set(state)
}

// 导出 store
export const useStore = () => {
  // 成员相关
  const members = computed(() => state.members || [])

  const getMember = (id) => state.members?.find(m => m.id === id)

  const addMember = (member) => {
    if (!state.members) state.members = []
    const newMember = { ...member, id: generateId() }
    state.members.push(newMember)
    saveData()
    return newMember
  }

  const updateMember = (id, updates) => {
    const index = state.members?.findIndex(m => m.id === id)
    if (index !== -1) {
      state.members[index] = { ...state.members[index], ...updates }
      saveData()
    }
  }

  // 项目相关
  const projects = computed(() => state.projects)

  const getProject = (id) => state.projects.find(p => p.id === id)

  const addProject = (project) => {
    const newProject = {
      ...project,
      id: generateId(),
      createdAt: new Date().toISOString(),
      status: project.status || 'pending'
    }
    state.projects.push(newProject)
    saveData()
    return newProject
  }

  const updateProject = (id, updates) => {
    const index = state.projects.findIndex(p => p.id === id)
    if (index !== -1) {
      state.projects[index] = { ...state.projects[index], ...updates }
      saveData()
    }
  }

  const deleteProject = (id) => {
    state.projects = state.projects.filter(p => p.id !== id)
    state.tasks = state.tasks.filter(t => t.projectId !== id)
    state.dependencies = state.dependencies.filter(d => {
      const fromTask = state.tasks.find(t => t.id === d.fromTaskId)
      return fromTask !== undefined
    })
    saveData()
  }

  // 任务相关
  const getTasksByProject = (projectId) => {
    return state.tasks
      .filter(t => t.projectId === projectId)
      .sort((a, b) => a.order - b.order)
  }

  const getTask = (id) => state.tasks.find(t => t.id === id)

  const addTask = (task) => {
    const projectTasks = state.tasks.filter(t => t.projectId === task.projectId)
    const newTask = {
      ...task,
      id: generateId(),
      progress: task.progress || 0,
      status: task.status || 'pending',
      isMilestone: task.isMilestone || false,
      color: task.color || '#409EFF',
      order: projectTasks.length + 1,
      estimatedHours: task.estimatedHours || 0,
      actualHours: task.actualHours || 0
    }
    state.tasks.push(newTask)
    saveData()
    return newTask
  }

  const updateTask = (id, updates) => {
    const index = state.tasks.findIndex(t => t.id === id)
    if (index !== -1) {
      state.tasks[index] = { ...state.tasks[index], ...updates }
      saveData()
    }
  }

  const deleteTask = (id) => {
    const deleteChildren = (parentId) => {
      const children = state.tasks.filter(t => t.parentId === parentId)
      children.forEach(child => {
        deleteChildren(child.id)
        state.tasks = state.tasks.filter(t => t.id !== child.id)
      })
    }
    deleteChildren(id)
    state.tasks = state.tasks.filter(t => t.id !== id)
    state.dependencies = state.dependencies.filter(
      d => d.fromTaskId !== id && d.toTaskId !== id
    )
    saveData()
  }

  // 依赖关系
  const getDependencies = (projectId) => {
    const taskIds = state.tasks.filter(t => t.projectId === projectId).map(t => t.id)
    return state.dependencies.filter(d => taskIds.includes(d.fromTaskId))
  }

  /**
   * 添加依赖关系
   * @param {string} fromTaskId - 前置任务ID
   * @param {string} toTaskId - 后置任务ID
   * @param {string} type - 依赖类型: FS(完成-开始), SS(开始-开始), FF(完成-完成), SF(开始-完成)
   */
  const addDependency = (fromTaskId, toTaskId, type = 'FS') => {
    // 验证依赖类型
    const validTypes = ['FS', 'SS', 'FF', 'SF']
    if (!validTypes.includes(type)) {
      type = 'FS'
    }

    const exists = state.dependencies.some(
      d => d.fromTaskId === fromTaskId && d.toTaskId === toTaskId
    )
    if (exists) return null

    // 检测循环依赖
    const wouldCreateCycle = (from, to) => {
      const visited = new Set()
      const check = (taskId) => {
        if (taskId === from) return true
        if (visited.has(taskId)) return false
        visited.add(taskId)
        const deps = state.dependencies.filter(d => d.fromTaskId === taskId)
        return deps.some(d => check(d.toTaskId))
      }
      return check(to)
    }

    if (wouldCreateCycle(fromTaskId, toTaskId)) {
      return null
    }

    const newDep = { id: generateId(), fromTaskId, toTaskId, type }
    state.dependencies.push(newDep)
    saveData()
    return newDep
  }

  const deleteDependency = (id) => {
    state.dependencies = state.dependencies.filter(d => d.id !== id)
    saveData()
  }

  // 统计
  const getProjectStats = (projectId) => {
    const tasks = getTasksByProject(projectId)
    const total = tasks.length
    const completed = tasks.filter(t => t.status === 'completed').length
    const inProgress = tasks.filter(t => t.status === 'progress').length
    const delayed = tasks.filter(t => t.status === 'delayed').length
    const avgProgress = total > 0
      ? Math.round(tasks.reduce((sum, t) => sum + t.progress, 0) / total)
      : 0
    return { total, completed, inProgress, delayed, avgProgress }
  }

  // 重置
  const resetData = () => {
    const initial = getInitialData()
    state.projects = initial.projects
    state.tasks = initial.tasks
    state.dependencies = initial.dependencies
    state.members = initial.members
    state.comments = initial.comments
    state.notifications = initial.notifications
    saveData()
  }

  // 评论相关
  const getCommentsByTask = (taskId) => {
    return (state.comments || []).filter(c => c.taskId === taskId)
  }

  const addComment = (taskId, memberId, content) => {
    if (!state.comments) state.comments = []
    const newComment = {
      id: generateId(),
      taskId,
      memberId,
      content,
      createdAt: new Date().toISOString()
    }
    state.comments.push(newComment)
    saveData()
    return newComment
  }

  const deleteComment = (id) => {
    state.comments = (state.comments || []).filter(c => c.id !== id)
    saveData()
  }

  // 通知相关
  const notifications = computed(() => state.notifications || [])

  const addNotification = (type, message, taskId = null) => {
    if (!state.notifications) state.notifications = []
    const notification = {
      id: generateId(),
      type, // 'due_soon', 'overdue', 'dependency_change', 'comment'
      message,
      taskId,
      read: false,
      createdAt: new Date().toISOString()
    }
    state.notifications.push(notification)
    saveData()
    return notification
  }

  const markNotificationRead = (id) => {
    const notification = state.notifications?.find(n => n.id === id)
    if (notification) {
      notification.read = true
      saveData()
    }
  }

  const clearNotifications = () => {
    state.notifications = []
    saveData()
  }

  // 检查即将到期的任务
  const checkDueTasks = () => {
    const today = new Date()
    const threeDaysLater = new Date(today)
    threeDaysLater.setDate(today.getDate() + 3)

    state.tasks.forEach(task => {
      if (task.status === 'completed') return
      const endDate = new Date(task.endDate)

      // 已过期
      if (endDate < today && task.status !== 'delayed') {
        addNotification('overdue', `任务"${task.name}"已过期`, task.id)
      }
      // 即将到期（3天内）
      else if (endDate <= threeDaysLater && endDate >= today) {
        const daysLeft = Math.ceil((endDate - today) / (1000 * 60 * 60 * 24))
        addNotification('due_soon', `任务"${task.name}"将在${daysLeft}天后到期`, task.id)
      }
    })
  }

  // 资源/工作负载统计
  const getMemberWorkload = (memberId, projectId = null) => {
    let tasks = state.tasks.filter(t => t.assigneeId === memberId && t.status !== 'completed')
    if (projectId) tasks = tasks.filter(t => t.projectId === projectId)

    const totalHours = tasks.reduce((sum, t) => sum + (t.estimatedHours || 0), 0)
    const taskCount = tasks.length

    return { totalHours, taskCount, tasks }
  }

  const getProjectWorkload = (projectId) => {
    const memberWorkloads = {}
    const projectTasks = state.tasks.filter(t => t.projectId === projectId)

    projectTasks.forEach(task => {
      if (!task.assigneeId) return
      if (!memberWorkloads[task.assigneeId]) {
        memberWorkloads[task.assigneeId] = { totalHours: 0, taskCount: 0 }
      }
      memberWorkloads[task.assigneeId].totalHours += task.estimatedHours || 0
      memberWorkloads[task.assigneeId].taskCount++
    })

    return memberWorkloads
  }

  // 工时统计
  const getWorkHoursStats = (projectId = null) => {
    let tasks = state.tasks
    if (projectId) {
      tasks = tasks.filter(t => t.projectId === projectId)
    }

    const stats = {
      totalEstimated: 0,
      totalActual: 0,
      byMember: {},
      byStatus: {
        pending: { estimated: 0, actual: 0, count: 0 },
        progress: { estimated: 0, actual: 0, count: 0 },
        completed: { estimated: 0, actual: 0, count: 0 },
        delayed: { estimated: 0, actual: 0, count: 0 }
      }
    }

    tasks.forEach(task => {
      const estimated = task.estimatedHours || 0
      const actual = task.actualHours || 0

      stats.totalEstimated += estimated
      stats.totalActual += actual

      // 按成员统计
      if (task.assigneeId) {
        if (!stats.byMember[task.assigneeId]) {
          stats.byMember[task.assigneeId] = {
            estimated: 0,
            actual: 0,
            count: 0,
            tasks: []
          }
        }
        stats.byMember[task.assigneeId].estimated += estimated
        stats.byMember[task.assigneeId].actual += actual
        stats.byMember[task.assigneeId].count++
        stats.byMember[task.assigneeId].tasks.push(task)
      }

      // 按状态统计
      const status = task.status || 'pending'
      if (stats.byStatus[status]) {
        stats.byStatus[status].estimated += estimated
        stats.byStatus[status].actual += actual
        stats.byStatus[status].count++
      }
    })

    return stats
  }

  // 获取项目工时汇总
  const getProjectWorkHoursSummary = (projectId) => {
    const project = getProject(projectId)
    if (!project) return null

    const stats = getWorkHoursStats(projectId)
    const tasks = getTasksByProject(projectId)

    return {
      project,
      stats,
      tasks,
      completionRate: stats.totalEstimated > 0
        ? Math.round((stats.totalActual / stats.totalEstimated) * 100)
        : 0
    }
  }

  // 获取所有项目的工时汇总
  const getAllProjectsWorkHours = () => {
    return state.projects.map(project => {
      const summary = getProjectWorkHoursSummary(project.id)
      return summary
    }).filter(s => s !== null)
  }

  return {
    // 成员
    members,
    getMember,
    addMember,
    updateMember,
    // 项目
    projects,
    getProject,
    addProject,
    updateProject,
    deleteProject,
    // 任务
    getTasksByProject,
    getTask,
    addTask,
    updateTask,
    deleteTask,
    // 依赖
    getDependencies,
    addDependency,
    deleteDependency,
    // 统计
    getProjectStats,
    // 评论
    getCommentsByTask,
    addComment,
    deleteComment,
    // 通知
    notifications,
    addNotification,
    markNotificationRead,
    clearNotifications,
    checkDueTasks,
    // 工作负载
    getMemberWorkload,
    getProjectWorkload,
    // 工时统计
    getWorkHoursStats,
    getProjectWorkHoursSummary,
    getAllProjectsWorkHours,
    // 重置
    resetData
  }
}

export default useStore
