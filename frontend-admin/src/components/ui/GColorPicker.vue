<template>
  <div class="g-color-picker" :class="{ 'g-color-picker--open': isOpen }">
    <div
      class="g-color-picker__trigger"
      :style="{ backgroundColor: modelValue }"
      @click="toggle"
    />

    <Transition name="dropdown">
      <div v-if="isOpen" class="g-color-picker__dropdown">
        <div class="g-color-picker__colors">
          <div
            v-for="color in colors"
            :key="color"
            class="g-color-picker__color"
            :class="{ 'g-color-picker__color--selected': color === modelValue }"
            :style="{ backgroundColor: color }"
            @click="selectColor(color)"
          />
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: { type: String, default: '#409EFF' }
})

const emit = defineEmits(['update:modelValue'])

const isOpen = ref(false)

const colors = [
  '#409EFF', '#67C23A', '#E6A23C', '#F56C6C', '#909399',
  '#00D4AA', '#7B68EE', '#FF6B6B', '#4ECDC4', '#45B7D1',
  '#96CEB4', '#FFEAA7', '#DDA0DD', '#98D8C8', '#F7DC6F'
]

const toggle = () => {
  isOpen.value = !isOpen.value
}

const selectColor = (color) => {
  emit('update:modelValue', color)
  isOpen.value = false
}

const handleClickOutside = (e) => {
  if (!e.target.closest('.g-color-picker')) {
    isOpen.value = false
  }
}

onMounted(() => {
  document.addEventListener('click', handleClickOutside)
})

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside)
})
</script>

<style scoped>
.g-color-picker {
  position: relative;
  display: inline-block;
}

.g-color-picker__trigger {
  width: 32px;
  height: 32px;
  border-radius: 4px;
  border: 1px solid #dcdfe6;
  cursor: pointer;
  transition: border-color 0.2s;
}

.g-color-picker__trigger:hover {
  border-color: #c0c4cc;
}

.g-color-picker--open .g-color-picker__trigger {
  border-color: #409eff;
}

.g-color-picker__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  padding: 8px;
}

.g-color-picker__colors {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 6px;
}

.g-color-picker__color {
  width: 24px;
  height: 24px;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.g-color-picker__color:hover {
  transform: scale(1.1);
}

.g-color-picker__color--selected {
  box-shadow: 0 0 0 2px #fff, 0 0 0 4px #409eff;
}

.dropdown-enter-active,
.dropdown-leave-active {
  transition: all 0.2s;
}

.dropdown-enter-from,
.dropdown-leave-to {
  opacity: 0;
  transform: translateY(-10px);
}
</style>
