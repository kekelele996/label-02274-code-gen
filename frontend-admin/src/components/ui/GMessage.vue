<template>
  <Teleport to="body">
    <TransitionGroup name="message" tag="div" class="g-message-container">
      <div
        v-for="msg in messages"
        :key="msg.id"
        class="g-message"
        :class="`g-message--${msg.type}`"
      >
        <span class="g-message__icon">{{ icons[msg.type] }}</span>
        <span class="g-message__content">{{ msg.content }}</span>
      </div>
    </TransitionGroup>
  </Teleport>
</template>

<script setup>
import { ref, onMounted, onUnmounted } from 'vue'

const messages = ref([])
const icons = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ'
}

let messageId = 0

const addMessage = (content, type = 'info', duration = 3000) => {
  const id = ++messageId
  messages.value.push({ id, content, type })

  setTimeout(() => {
    const index = messages.value.findIndex(m => m.id === id)
    if (index > -1) {
      messages.value.splice(index, 1)
    }
  }, duration)
}

// 暴露给全局使用
const message = {
  success: (content) => addMessage(content, 'success'),
  error: (content) => addMessage(content, 'error'),
  warning: (content) => addMessage(content, 'warning'),
  info: (content) => addMessage(content, 'info')
}

defineExpose({ message })

// 挂载到 window 供全局调用
onMounted(() => {
  window.$message = message
})

onUnmounted(() => {
  delete window.$message
})
</script>

<style scoped>
.g-message-container {
  position: fixed;
  top: 20px;
  left: 50%;
  transform: translateX(-50%);
  z-index: 2000;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.g-message {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 12px 20px;
  background: #fff;
  border-radius: 6px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  font-size: 14px;
}

.g-message__icon {
  font-size: 16px;
}

.g-message--success {
  background: #f0f9eb;
  color: #67c23a;
}

.g-message--error {
  background: #fef0f0;
  color: #f56c6c;
}

.g-message--warning {
  background: #fdf6ec;
  color: #e6a23c;
}

.g-message--info {
  background: #f4f4f5;
  color: #909399;
}

.message-enter-active,
.message-leave-active {
  transition: all 0.3s;
}

.message-enter-from {
  opacity: 0;
  transform: translateY(-20px);
}

.message-leave-to {
  opacity: 0;
  transform: translateY(-20px);
}
</style>
