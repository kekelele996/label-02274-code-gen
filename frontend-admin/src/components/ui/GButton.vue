<template>
  <button
    class="g-button"
    :class="[
      `g-button--${type}`,
      `g-button--${size}`,
      { 'g-button--disabled': disabled }
    ]"
    :disabled="disabled"
    @click="$emit('click', $event)"
  >
    <slot />
  </button>
</template>

<script setup>
defineProps({
  type: { type: String, default: 'default' }, // default, primary, success, warning, danger
  size: { type: String, default: 'medium' }, // small, medium, large
  disabled: { type: Boolean, default: false }
})

defineEmits(['click'])
</script>

<style scoped>
.g-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  color: #606266;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: all 0.2s;
  white-space: nowrap;
}

.g-button--small { padding: 5px 12px; font-size: 12px; }
.g-button--medium { padding: 8px 16px; }
.g-button--large { padding: 12px 20px; font-size: 16px; }

.g-button:hover:not(:disabled) {
  border-color: #409eff;
  color: #409eff;
}

.g-button--primary {
  background: #409eff;
  border-color: #409eff;
  color: #fff;
}
.g-button--primary:hover:not(:disabled) {
  background: #66b1ff;
  border-color: #66b1ff;
  color: #fff;
}

.g-button--success {
  background: #67c23a;
  border-color: #67c23a;
  color: #fff;
}
.g-button--success:hover:not(:disabled) {
  background: #85ce61;
  border-color: #85ce61;
}

.g-button--warning {
  background: #e6a23c;
  border-color: #e6a23c;
  color: #fff;
}

.g-button--danger {
  background: #f56c6c;
  border-color: #f56c6c;
  color: #fff;
}
.g-button--danger:hover:not(:disabled) {
  background: #f78989;
  border-color: #f78989;
}

.g-button--disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
</style>
