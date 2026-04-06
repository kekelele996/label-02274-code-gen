<template>
  <div class="g-slider">
    <div ref="runway" class="g-slider__runway" @click="handleClick">
      <div class="g-slider__bar" :style="{ width: percentage + '%' }" />
      <div
        class="g-slider__button"
        :style="{ left: percentage + '%' }"
        @mousedown="startDrag"
      >
        <span class="g-slider__tooltip">{{ modelValue }}%</span>
      </div>
    </div>
    <div class="g-slider__marks">
      <span
        v-for="mark in marks"
        :key="mark"
        class="g-slider__mark"
        :style="{ left: mark + '%' }"
        @click="setValue(mark)"
      >
        {{ mark }}%
      </span>
    </div>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: { type: Number, default: 0 },
  min: { type: Number, default: 0 },
  max: { type: Number, default: 100 },
  marks: { type: Array, default: () => [0, 25, 50, 75, 100] }
})

const emit = defineEmits(['update:modelValue'])

const runway = ref(null)

const percentage = computed(() => {
  return ((props.modelValue - props.min) / (props.max - props.min)) * 100
})

const setValue = (value) => {
  emit('update:modelValue', Math.max(props.min, Math.min(props.max, value)))
}

const handleClick = (e) => {
  const rect = runway.value.getBoundingClientRect()
  const percent = ((e.clientX - rect.left) / rect.width) * 100
  const value = Math.round((percent / 100) * (props.max - props.min) + props.min)
  setValue(value)
}

const startDrag = (e) => {
  e.preventDefault()

  const onMove = (moveEvent) => {
    const rect = runway.value.getBoundingClientRect()
    const percent = ((moveEvent.clientX - rect.left) / rect.width) * 100
    const value = Math.round((percent / 100) * (props.max - props.min) + props.min)
    setValue(value)
  }

  const onUp = () => {
    document.removeEventListener('mousemove', onMove)
    document.removeEventListener('mouseup', onUp)
  }

  document.addEventListener('mousemove', onMove)
  document.addEventListener('mouseup', onUp)
}
</script>

<style scoped>
.g-slider {
  padding: 10px 0 30px;
}

.g-slider__runway {
  position: relative;
  height: 6px;
  background: #e4e7ed;
  border-radius: 3px;
  cursor: pointer;
}

.g-slider__bar {
  position: absolute;
  height: 100%;
  background: #409eff;
  border-radius: 3px;
}

.g-slider__button {
  position: absolute;
  top: 50%;
  width: 16px;
  height: 16px;
  background: #fff;
  border: 2px solid #409eff;
  border-radius: 50%;
  transform: translate(-50%, -50%);
  cursor: grab;
  transition: transform 0.1s;
}

.g-slider__button:hover {
  transform: translate(-50%, -50%) scale(1.2);
}

.g-slider__button:hover .g-slider__tooltip {
  opacity: 1;
  visibility: visible;
}

.g-slider__tooltip {
  position: absolute;
  bottom: 100%;
  left: 50%;
  transform: translateX(-50%);
  padding: 4px 8px;
  background: #303133;
  color: #fff;
  font-size: 12px;
  border-radius: 4px;
  white-space: nowrap;
  opacity: 0;
  visibility: hidden;
  transition: opacity 0.2s;
  margin-bottom: 8px;
}

.g-slider__marks {
  position: relative;
  margin-top: 12px;
}

.g-slider__mark {
  position: absolute;
  transform: translateX(-50%);
  font-size: 12px;
  color: #909399;
  cursor: pointer;
}

.g-slider__mark:hover {
  color: #409eff;
}
</style>
