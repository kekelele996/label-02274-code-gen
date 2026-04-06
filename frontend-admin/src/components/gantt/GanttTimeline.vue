<template>
  <div class="gantt-right">
    <div ref="timelineHeaderRef" class="timeline-header">
      <div
        v-for="(date, index) in timelineDates"
        :key="index"
        class="timeline-cell"
        :class="{
          'is-weekend': isWeekend(date),
          'is-today': isToday(date)
        }"
        :style="{ width: cellWidth + 'px' }"
      >
        {{ formatDateLabel(date) }}
      </div>
    </div>
    <div ref="timelineBodyRef" class="timeline-body" @scroll="onScroll">
      <!-- 网格背景 -->
      <div class="grid-bg">
        <div
          v-for="(date, index) in timelineDates"
          :key="'g' + index"
          class="grid-col"
          :class="{ 'is-weekend': isWeekend(date) }"
          :style="{ width: cellWidth + 'px' }"
        />
      </div>
      <!-- 今日线 -->
      <div v-if="todayPosition >= 0" class="today-line" :style="{ left: todayPosition + 'px' }" />
      <!-- 任务条 -->
      <slot name="tasks" />
      <!-- 依赖连线 -->
      <slot name="dependencies" />
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'
import { formatShortDate, isWeekend as checkWeekend, isToday as checkToday, daysBetween } from '@/utils/date'

const props = defineProps({
  timelineDates: { type: Array, required: true },
  cellWidth: { type: Number, required: true },
  viewMode: { type: String, default: 'day' }
})

const emit = defineEmits(['scroll'])

const timelineHeaderRef = ref(null)
const timelineBodyRef = ref(null)

const isWeekend = (date) => checkWeekend(date)
const isToday = (date) => checkToday(date)

const formatDateLabel = (date) => {
  if (props.viewMode === 'month') return `${date.getFullYear()}/${date.getMonth() + 1}`
  return formatShortDate(date)
}

const todayPosition = computed(() => {
  if (!props.timelineDates.length) return -1
  const today = new Date()
  const diff = daysBetween(props.timelineDates[0], today)
  if (diff < 0 || diff > props.timelineDates.length) return -1
  return diff * props.cellWidth + props.cellWidth / 2
})

const onScroll = (e) => {
  if (timelineHeaderRef.value) {
    timelineHeaderRef.value.scrollLeft = e.target.scrollLeft
  }
  emit('scroll', e)
}

const setScrollTop = (top) => {
  if (timelineBodyRef.value) timelineBodyRef.value.scrollTop = top
}

defineExpose({ setScrollTop, timelineBodyRef })
</script>
