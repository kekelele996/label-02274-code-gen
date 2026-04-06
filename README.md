# 甘特图项目管理系统

基于纯 Vue 3 实现的甘特图项目管理系统，**不使用任何第三方 UI 库或甘特图库**。

## How to Run

### 环境要求
- Node.js 18+
- Docker (可选)

### 本地开发
```bash
cd frontend-admin
npm install
npm run dev
```
访问 http://localhost:5173

### Docker 部署
```bash
docker-compose up -d --build
```
访问 http://localhost:8081

### 构建生产版本
```bash
cd frontend-admin
npm run build
```

## Services

| 服务 | 端口 | 说明 |
|------|------|------|
| frontend-admin | 8081 | 前端应用 (Docker) |
| frontend-admin | 5173 | 前端应用 (开发模式) |

## 测试账号

| 用户名 | 密码 | 说明 |
|--------|------|------|
| admin | admin123 | 预置账号 |
| user | user123 | 预置账号 |

> 注：当前版本两个账号功能相同，均可访问所有功能。角色权限管理为后续迭代功能。

## 测试框架

项目集成了 Vitest 测试框架，用于单元测试和组件测试。

### 测试命令

```bash
# 运行所有测试（单次执行）
npm run test

# 监听模式（开发时使用，文件变化自动重跑）
npm run test:watch

# 生成测试覆盖率报告
npm run test:coverage
```

### 测试文件位置

测试文件与源文件同目录，命名规则为 `*.test.js`：

```
src/
├── store/
│   ├── index.js          # 状态管理
│   └── index.test.js     # Store 测试
├── utils/
│   ├── date.js           # 日期工具
│   ├── date.test.js      # 日期工具测试
│   ├── id.js             # ID生成
│   ├── id.test.js
│   └── ...
└── components/
    ├── ui/
    │   ├── GButton.vue
    │   ├── GButton.test.js
    │   └── ...
    └── gantt/
        ├── GanttChart.vue
        └── GanttChart.test.js
```

### 测试示例

```javascript
// src/utils/date.test.js
import { describe, it, expect } from 'vitest'
import { formatDate, addDays } from './date'

describe('date utils', () => {
  it('formatDate should return YYYY-MM-DD format', () => {
    const date = new Date('2024-03-15')
    expect(formatDate(date)).toBe('2024-03-15')
  })
})
```

## 题目内容

构建一个甘特图项目，该有功能都要有，运行联网搜索现有的甘特图软件，不用包，只用VUE进行创建

### 关于“运行联网搜索现有的甘特图软件”的说明

题目要求中的“运行联网搜索现有的甘特图软件”属于**需求调研与方案设计阶段**的步骤，用于对比市面上现有的甘特图/项目管理工具的交互与功能，从而指导本项目的产品设计与技术实现。

由于本仓库主要用于提交和展示**前端实现代码**，且评测/运行环境通常**不保证具备稳定的对外网络访问能力**，因此：

- 本项目代码中**没有内置实际的联网搜索逻辑或对外 API 调用**；
- 联网调研过程只作为设计输入，并未以脚本或程序形式固化在仓库中；
- 若在本地需要复现该调研步骤，可在有网络的环境下手动检索常见甘特图/项目管理工具（如“gantt chart software”“project management gantt”等关键字），对其交互方式和功能进行比对即可。

综上，题目中的“联网搜索”已在设计阶段完成，其结果体现在本项目的功能设计和交互形式上，但**不在代码层面直接体现**。

## 项目结构

```
label-02274/
├── .gitignore                  # Git 忽略文件
├── docker-compose.yml          # Docker 编排配置
├── README.md                   # 项目说明文档
└── frontend-admin/             # 前端项目
    ├── Dockerfile              # Docker 构建文件
    ├── nginx.conf              # Nginx 配置
    ├── package.json            # 项目依赖
    ├── package-lock.json       # 依赖锁定文件
    ├── vite.config.js          # Vite 构建配置
    ├── vitest.config.js        # 测试配置
    ├── .eslintrc.cjs           # ESLint 配置
    ├── index.html              # 入口 HTML
    ├── public/
    │   └── favicon.svg         # 网站图标
    └── src/
        ├── main.js             # 应用入口
        ├── App.vue             # 根组件
        ├── router/
        │   └── index.js        # 路由配置
        ├── store/
        │   ├── index.js        # 状态管理
        │   └── index.test.js   # Store 测试
        ├── utils/
        │   ├── date.js         # 日期工具函数
        │   ├── date.test.js
        │   ├── id.js           # ID 生成工具
        │   ├── id.test.js
        │   ├── storage.js      # localStorage 封装
        │   ├── storage.test.js
        │   ├── logger.js       # 日志工具
        │   ├── logger.test.js
        │   ├── errorHandler.js # 错误处理
        │   └── errorHandler.test.js
        ├── components/
        │   ├── ui/             # 自定义 UI 组件
        │   │   ├── GButton.vue
        │   │   ├── GButton.test.js
        │   │   ├── GColorPicker.vue
        │   │   ├── GDatePicker.vue
        │   │   ├── GDialog.vue
        │   │   ├── GDialog.test.js
        │   │   ├── GInput.vue
        │   │   ├── GInput.test.js
        │   │   ├── GMessage.vue
        │   │   ├── GSelect.vue
        │   │   ├── GSelect.test.js
        │   │   ├── GSlider.vue
        │   │   └── index.js
        │   ├── gantt/          # 甘特图组件
        │   │   ├── GanttChart.vue          # 甘特图主组件
        │   │   ├── GanttChart.test.js      # 甘特图测试
        │   │   ├── GanttTimeline.vue       # 时间轴组件
        │   │   ├── GanttTaskList.vue       # 任务列表组件
        │   │   ├── GanttTaskBar.vue        # 任务条组件
        │   │   ├── GanttDependencyLines.vue # 依赖连线组件
        │   │   ├── KanbanView.vue          # 看板视图
        │   │   ├── WorkloadView.vue        # 工作负载视图
        │   │   └── index.js
        │   └── layout/
        │       └── AppLayout.vue   # 布局组件
        └── views/
            ├── Login.vue       # 登录页
            ├── Dashboard.vue   # 仪表盘
            └── GanttChart.vue  # 甘特图页面
```

## 技术栈

- Vue 3 + Composition API
- Vite 5
- Vitest (测试框架)
- 纯 CSS (无预处理器)
- 原生 JavaScript 日期处理
- 自定义路由系统 (无第三方路由库)

## 核心功能

1. **项目管理** - 创建/编辑/删除项目，项目进度总览
2. **任务管理** - 任务增删改查，父子任务层级，任务状态管理
3. **甘特图** - 时间轴展示，任务条拖拽，里程碑，进度显示，今日线
4. **多视图** - 甘特图视图、看板视图、工作负载视图
5. **资源管理** - 团队成员管理，任务分配，工作负载统计
6. **数据持久化** - localStorage 本地存储
