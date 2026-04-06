<template>
  <Teleport to="body">
    <Transition name="dialog">
      <div v-if="visible" class="g-dialog-overlay" @click.self="handleClose">
        <div class="g-dialog" :style="{ width }">
          <div class="g-dialog__header">
            <span class="g-dialog__title">{{ title }}</span>
            <button class="g-dialog__close" @click="handleClose">
              ×
            </button>
          </div>
          <div class="g-dialog__body">
            <slot />
          </div>
          <div v-if="$slots.footer" class="g-dialog__footer">
            <slot name="footer" />
          </div>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>

<script setup>
const props = defineProps({
  visible: { type: Boolean, default: false },
  title: { type: String, default: '' },
  width: { type: String, default: '500px' }
})

const emit = defineEmits(['update:visible', 'close'])

const handleClose = () => {
  emit('update:visible', false)
  emit('close')
}
</script>

<style scoped>
.g-dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
}

.g-dialog {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  max-height: 90vh;
  display: flex;
  flex-direction: column;
  overflow: visible;
}

.g-dialog__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 16px 20px;
  border-bottom: 1px solid #ebeef5;
}

.g-dialog__title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
}

.g-dialog__close {
  background: none;
  border: none;
  font-size: 24px;
  color: #909399;
  cursor: pointer;
  padding: 0;
  line-height: 1;
}

.g-dialog__close:hover {
  color: #409eff;
}

.g-dialog__body {
  padding: 20px;
  overflow: visible;
  flex: 1;
}

.g-dialog__footer {
  padding: 12px 20px;
  border-top: 1px solid #ebeef5;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.dialog-enter-active,
.dialog-leave-active {
  transition: opacity 0.3s;
}

.dialog-enter-active .g-dialog,
.dialog-leave-active .g-dialog {
  transition: transform 0.3s;
}

.dialog-enter-from,
.dialog-leave-to {
  opacity: 0;
}

.dialog-enter-from .g-dialog,
.dialog-leave-to .g-dialog {
  transform: scale(0.9);
}
</style>
