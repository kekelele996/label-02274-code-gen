<template>
  <div
    class="task-bar"
    :class="{ 'is-milestone': task.isMilestone }"
    :style="barStyle"
    @mousedown="onMouseDown($event, 'move')"
    @click="$emit('select', task.id)"
  >
    <template v-if="!task.isMilestone">
      <div class="bar-progress" :style="{ width: task.progress + '%' }" />
      <span class="bar-label">{{ task.name }}</span>
      <div class="resize-handle left" @mousedown.stop="onMouseDown($event, 'left')" />
      <div class="resize-handle right" @mousedown.stop="onMouseDown($event, 'right')" />
    </template>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { daysBetween, addDays } from '@/utils/date'

const props = defineProps({
  task: { type: Object, required: true },
  timelineStart: { type: Date, required: true },
  cellWidth: { type: Number, required: true }
})

const emit = defineEmits(['select', 'update'])

const getTaskStartX = () => {
  return daysBetween(props.timelineStart, props.task.startDate) * props.cellWidth
}

const getTaskEndX = () => {
  return (daysBetween(props.timelineStart, props.task.endDate) + 1) * props.cellWidth
}

const barStyle = computed(() => {
  const left = getTaskStartX()
  const width = props.task.isMilestone ? 16 : Math.max(getTaskEndX() - left, props.cellWidth)
  return { left: left + 'px', width: width + 'px', backgroundColor: props.task.color }
})

const onMouseDown = (e, type) => {
  if (props.task.isMilestone && type !== 'move') return
  e.preventDefault()

  const startX = e.clientX
  const originalStart = props.task.startDate
  const originalEnd = props.task.endDate

  const onMove = (moveEvent) => {
    const deltaX = moveEvent.clientX - startX
    const deltaDays = Math.round(deltaX / props.cellWidth)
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
    if (Object.keys(updates).length) emit('update', props.task.id, updates)
  }

  const onUp = () => {
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }
  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}
</script>
