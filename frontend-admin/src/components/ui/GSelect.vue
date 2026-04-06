<template>
  <div class="g-select" :class="{ 'g-select--open': isOpen }">
    <div class="g-select__trigger" @click="toggle">
      <span class="g-select__value">{{ displayValue || placeholder }}</span>
      <span class="g-select__arrow">▼</span>
    </div>
    <Transition name="dropdown">
      <div v-if="isOpen" class="g-select__dropdown">
        <div
          v-for="option in options"
          :key="option.value"
          class="g-select__option"
          :class="{ 'g-select__option--selected': option.value === modelValue }"
          @click="select(option.value)"
        >
          {{ option.label }}
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'

const props = defineProps({
  modelValue: { type: [String, Number], default: '' },
  options: { type: Array, default: () => [] }, // [{ label, value }]
  placeholder: { type: String, default: '请选择' }
})

const emit = defineEmits(['update:modelValue', 'change'])

const isOpen = ref(false)

const displayValue = computed(() => {
  const option = props.options.find(o => o.value === props.modelValue)
  return option?.label || ''
})

const toggle = () => {
  isOpen.value = !isOpen.value
}

const select = (value) => {
  emit('update:modelValue', value)
  emit('change', value)
  isOpen.value = false
}

const handleClickOutside = (e) => {
  if (!e.target.closest('.g-select')) {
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
.g-select {
  position: relative;
  width: 100%;
}

.g-select__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
  transition: border-color 0.2s;
}

.g-select__trigger:hover {
  border-color: #c0c4cc;
}

.g-select--open .g-select__trigger {
  border-color: #409eff;
}

.g-select__value {
  color: #606266;
  font-size: 14px;
}

.g-select__arrow {
  font-size: 10px;
  color: #c0c4cc;
  transition: transform 0.2s;
}

.g-select--open .g-select__arrow {
  transform: rotate(180deg);
}

.g-select__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  right: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  max-height: 200px;
  overflow-y: auto;
}

.g-select__option {
  padding: 8px 12px;
  font-size: 14px;
  color: #606266;
  cursor: pointer;
  transition: background 0.2s;
}

.g-select__option:hover {
  background: #f5f7fa;
}

.g-select__option--selected {
  color: #409eff;
  font-weight: 500;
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
