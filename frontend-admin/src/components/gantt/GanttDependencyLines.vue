<template>
  <svg class="dep-svg" :width="width" :height="height">
    <defs>
      <marker
        id="arrow"
        markerWidth="8"
        markerHeight="6"
        refX="7"
        refY="3"
        orient="auto"
      >
        <polygon points="0 0, 8 3, 0 6" fill="#909399" />
      </marker>
      <marker
        id="arrow-ss"
        markerWidth="8"
        markerHeight="6"
        refX="7"
        refY="3"
        orient="auto"
      >
        <polygon points="0 0, 8 3, 0 6" fill="#67C23A" />
      </marker>
      <marker
        id="arrow-ff"
        markerWidth="8"
        markerHeight="6"
        refX="7"
        refY="3"
        orient="auto"
      >
        <polygon points="0 0, 8 3, 0 6" fill="#E6A23C" />
      </marker>
      <marker
        id="arrow-sf"
        markerWidth="8"
        markerHeight="6"
        refX="7"
        refY="3"
        orient="auto"
      >
        <polygon points="0 0, 8 3, 0 6" fill="#F56C6C" />
      </marker>
    </defs>
    <path
      v-for="dep in paths"
      :key="dep.id"
      :d="dep.path"
      fill="none"
      :stroke="getStrokeColor(dep.type)"
      stroke-width="1.5"
      :marker-end="getMarker(dep.type)"
    />
  </svg>
</template>

<script setup>
import { computed } from 'vue'
import { daysBetween } from '@/utils/date'

const props = defineProps({
  dependencies: { type: Array, required: true },
  tasks: { type: Array, required: true },
  timelineStart: { type: Date, required: true },
  cellWidth: { type: Number, required: true },
  width: { type: Number, required: true },
  height: { type: Number, required: true }
})

const getTaskStartX = (task) => {
  return daysBetween(props.timelineStart, task.startDate) * props.cellWidth
}

const getTaskEndX = (task) => {
  return (daysBetween(props.timelineStart, task.endDate) + 1) * props.cellWidth
}

const getStrokeColor = (type) => {
  const colors = { FS: '#909399', SS: '#67C23A', FF: '#E6A23C', SF: '#F56C6C' }
  return colors[type] || colors.FS
}

const getMarker = (type) => {
  const markers = { FS: 'url(#arrow)', SS: 'url(#arrow-ss)', FF: 'url(#arrow-ff)', SF: 'url(#arrow-sf)' }
  return markers[type] || markers.FS
}

const paths = computed(() => {
  return props.dependencies.map(dep => {
    const fromTask = props.tasks.find(t => t.id === dep.fromTaskId)
    const toTask = props.tasks.find(t => t.id === dep.toTaskId)
    if (!fromTask || !toTask) return null

    const fromIndex = props.tasks.indexOf(fromTask)
    const toIndex = props.tasks.indexOf(toTask)
    const fromY = fromIndex * 40 + 20
    const toY = toIndex * 40 + 20

    let fromX, toX, path

    // 根据依赖类型计算连线位置
    switch (dep.type) {
    case 'SS': // 开始-开始
      fromX = getTaskStartX(fromTask)
      toX = getTaskStartX(toTask)
      path = `M ${fromX} ${fromY} L ${Math.min(fromX, toX) - 15} ${fromY} L ${Math.min(fromX, toX) - 15} ${toY} L ${toX} ${toY}`
      break
    case 'FF': // 完成-完成
      fromX = getTaskEndX(fromTask)
      toX = getTaskEndX(toTask)
      path = `M ${fromX} ${fromY} L ${Math.max(fromX, toX) + 15} ${fromY} L ${Math.max(fromX, toX) + 15} ${toY} L ${toX} ${toY}`
      break
    case 'SF': // 开始-完成
      fromX = getTaskStartX(fromTask)
      toX = getTaskEndX(toTask)
      const midXSF = Math.min(fromX - 15, toX + 15)
      path = `M ${fromX} ${fromY} L ${midXSF} ${fromY} L ${midXSF} ${toY} L ${toX} ${toY}`
      break
    default: // FS 完成-开始
      fromX = getTaskEndX(fromTask)
      toX = getTaskStartX(toTask)
      const midX = Math.max(fromX + 15, toX - 30)
      path = `M ${fromX} ${fromY} L ${midX} ${fromY} L ${midX} ${toY} L ${toX} ${toY}`
    }

    return { id: dep.id, path, type: dep.type }
  }).filter(Boolean)
})
</script>
