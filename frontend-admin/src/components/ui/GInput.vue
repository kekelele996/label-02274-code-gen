<template>
  <div class="g-input" :class="{ 'g-input--disabled': disabled }">
    <input
      v-if="type !== 'textarea'"
      :type="type"
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      class="g-input__inner"
      @input="$emit('update:modelValue', $event.target.value)"
      @focus="$emit('focus', $event)"
      @blur="$emit('blur', $event)"
    >
    <textarea
      v-else
      :value="modelValue"
      :placeholder="placeholder"
      :disabled="disabled"
      :rows="rows"
      class="g-input__inner g-input__textarea"
      @input="$emit('update:modelValue', $event.target.value)"
    />
  </div>
</template>

<script setup>
defineProps({
  modelValue: { type: [String, Number], default: '' },
  type: { type: String, default: 'text' },
  placeholder: { type: String, default: '' },
  disabled: { type: Boolean, default: false },
  rows: { type: Number, default: 3 }
})

defineEmits(['update:modelValue', 'focus', 'blur'])
</script>

<style scoped>
.g-input {
  width: 100%;
}

.g-input__inner {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  font-size: 14px;
  color: #606266;
  background: #fff;
  transition: border-color 0.2s;
  outline: none;
}

.g-input__inner:focus {
  border-color: #409eff;
}

.g-input__inner::placeholder {
  color: #c0c4cc;
}

.g-input__textarea {
  resize: vertical;
  min-height: 60px;
}

.g-input--disabled .g-input__inner {
  background: #f5f7fa;
  cursor: not-allowed;
}
</style>
