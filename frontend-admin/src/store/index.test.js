/**
 * Store 状态管理测试
 */
import { describe, it, expect, beforeEach, vi } from 'vitest'
import { useStore } from './index'

// Mock storage
vi.mock('@/utils/storage', () => ({
  default: {
    get: vi.fn(() => null),
    set: vi.fn(),
    clear: vi.fn()
  }
}))

describe('store', () => {
  let store

  beforeEach(() => {
    vi.clearAllMocks()
    store = useStore()
  })

  describe('projects', () => {
    it('should have initial projects', () => {
      expect(store.projects.value).toBeDefined()
      expect(Array.isArray(store.projects.value)).toBe(true)
    })

    it('should add a new project', () => {
      const initialCount = store.projects.value.length
      const newProject = store.addProject({
        name: 'Test Project',
        description: 'Test Description',
        startDate: '2024-01-01',
        endDate: '2024-01-31'
      })

      expect(newProject.id).toBeDefined()
      expect(newProject.name).toBe('Test Project')
      expect(store.projects.value.length).toBe(initialCount + 1)
    })

    it('should update a project', () => {
      const project = store.projects.value[0]
      store.updateProject(project.id, { name: 'Updated Name' })

      const updated = store.getProject(project.id)
      expect(updated.name).toBe('Updated Name')
    })

    it('should delete a project and its tasks', () => {
      const project = store.projects.value[0]
      const projectId = project.id
      const initialTaskCount = store.getTasksByProject(projectId).length

      store.deleteProject(projectId)

      expect(store.getProject(projectId)).toBeUndefined()
      expect(store.getTasksByProject(projectId)).toHaveLength(0)
    })

    it('should get project by id', () => {
      const project = store.projects.value[0]
      const found = store.getProject(project.id)

      expect(found).toBeDefined()
      expect(found.id).toBe(project.id)
    })
  })

  describe('tasks', () => {
    it('should get tasks by project', () => {
      const project = store.projects.value[0]
      const tasks = store.getTasksByProject(project.id)

      expect(Array.isArray(tasks)).toBe(true)
    })

    it('should add a new task', () => {
      const project = store.projects.value[0]
      const initialCount = store.getTasksByProject(project.id).length

      const newTask = store.addTask({
        projectId: project.id,
        name: 'New Task',
        startDate: '2024-01-01',
        endDate: '2024-01-05'
      })

      expect(newTask.id).toBeDefined()
      expect(newTask.name).toBe('New Task')
      expect(store.getTasksByProject(project.id).length).toBe(initialCount + 1)
    })

    it('should update a task', () => {
      const project = store.projects.value[0]
      const tasks = store.getTasksByProject(project.id)
      const task = tasks[0]

      store.updateTask(task.id, { progress: 50 })

      const updated = store.getTask(task.id)
      expect(updated.progress).toBe(50)
    })

    it('should delete a task', () => {
      const project = store.projects.value[0]
      const tasks = store.getTasksByProject(project.id)
      const task = tasks[0]
      const initialCount = tasks.length

      store.deleteTask(task.id)

      expect(store.getTask(task.id)).toBeUndefined()
    })

    it('should set default values for new task', () => {
      const project = store.projects.value[0]
      const newTask = store.addTask({
        projectId: project.id,
        name: 'Task with defaults',
        startDate: '2024-01-01',
        endDate: '2024-01-05'
      })

      expect(newTask.progress).toBe(0)
      expect(newTask.status).toBe('pending')
      expect(newTask.isMilestone).toBe(false)
      expect(newTask.color).toBe('#409EFF')
    })
  })

  describe('dependencies', () => {
    it('should add a dependency', () => {
      const project = store.projects.value[0]
      const tasks = store.getTasksByProject(project.id)

      if (tasks.length >= 2) {
        const dep = store.addDependency(tasks[0].id, tasks[1].id, 'FS')
        expect(dep).toBeDefined()
        expect(dep.fromTaskId).toBe(tasks[0].id)
        expect(dep.toTaskId).toBe(tasks[1].id)
      }
    })

    it('should not add duplicate dependency', () => {
      const project = store.projects.value[0]
      const tasks = store.getTasksByProject(project.id)

      if (tasks.length >= 2) {
        store.addDependency(tasks[0].id, tasks[1].id, 'FS')
        const duplicate = store.addDependency(tasks[0].id, tasks[1].id, 'FS')
        expect(duplicate).toBeNull()
      }
    })

    it('should get dependencies by project', () => {
      const project = store.projects.value[0]
      const deps = store.getDependencies(project.id)

      expect(Array.isArray(deps)).toBe(true)
    })
  })

  describe('statistics', () => {
    it('should calculate project stats', () => {
      const project = store.projects.value[0]
      const stats = store.getProjectStats(project.id)

      expect(stats).toHaveProperty('total')
      expect(stats).toHaveProperty('completed')
      expect(stats).toHaveProperty('inProgress')
      expect(stats).toHaveProperty('delayed')
      expect(stats).toHaveProperty('avgProgress')
    })
  })

  describe('reset', () => {
    it('should reset data to initial state', () => {
      // 添加一些数据
      store.addProject({ name: 'Extra', startDate: '2024-01-01', endDate: '2024-12-31' })

      store.resetData()

      // 应该恢复到初始状态
      expect(store.projects.value.length).toBeGreaterThan(0)
    })
  })
})
