<template>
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
    <div ref="taskListRef" class="task-list" @scroll="onScroll">
      <div
        v-for="task in tasks"
        :key="task.id"
        class="task-row"
        :class="{
          'is-child': task.level > 0,
          'is-selected': selectedTaskId === task.id,
          'is-milestone': task.isMilestone
        }"
        :style="{ paddingLeft: task.level * 20 + 12 + 'px' }"
        @click="$emit('select', task.id)"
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
          <button class="btn-icon" title="编辑" @click.stop="$emit('edit', task)">
            ✎
          </button>
          <button class="btn-icon" title="依赖" @click.stop="$emit('dependency', task)">
            ⇢
          </button>
          <button class="btn-icon danger" title="删除" @click.stop="$emit('delete', task.id)">
            ✕
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'

defineProps({
  tasks: { type: Array, required: true },
  selectedTaskId: { type: String, default: '' }
})

const emit = defineEmits(['select', 'edit', 'dependency', 'delete', 'scroll'])

const taskListRef = ref(null)

const onScroll = (e) => {
  emit('scroll', e.target.scrollTop)
}

const setScrollTop = (top) => {
  if (taskListRef.value) taskListRef.value.scrollTop = top
}

defineExpose({ setScrollTop })
</script>
