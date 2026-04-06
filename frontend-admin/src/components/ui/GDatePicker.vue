<template>
  <div class="g-date-picker" :class="{ 'g-date-picker--open': isOpen }">
    <div class="g-date-picker__trigger" @click="toggle">
      <span class="g-date-picker__value">{{ displayValue || placeholder }}</span>
      <span class="g-date-picker__icon">📅</span>
    </div>

    <Transition name="dropdown">
      <div v-if="isOpen" class="g-date-picker__dropdown">
        <div class="g-date-picker__header">
          <button @click="prevMonth">
            ◀
          </button>
          <span>{{ currentYear }}年 {{ currentMonth + 1 }}月</span>
          <button @click="nextMonth">
            ▶
          </button>
        </div>

        <div class="g-date-picker__weekdays">
          <span v-for="day in weekdays" :key="day">{{ day }}</span>
        </div>

        <div class="g-date-picker__days">
          <span
            v-for="(day, index) in calendarDays"
            :key="index"
            class="g-date-picker__day"
            :class="{
              'g-date-picker__day--other': day.isOtherMonth,
              'g-date-picker__day--today': day.isToday,
              'g-date-picker__day--selected': day.isSelected
            }"
            @click="selectDate(day)"
          >
            {{ day.date }}
          </span>
        </div>

        <div class="g-date-picker__footer">
          <button @click="selectToday">
            今天
          </button>
          <button @click="clear">
            清除
          </button>
        </div>
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onUnmounted } from 'vue'
import { formatDate } from '@/utils/date'

const props = defineProps({
  modelValue: { type: String, default: '' },
  placeholder: { type: String, default: '选择日期' }
})

const emit = defineEmits(['update:modelValue', 'change'])

const isOpen = ref(false)
const currentYear = ref(new Date().getFullYear())
const currentMonth = ref(new Date().getMonth())

const weekdays = ['日', '一', '二', '三', '四', '五', '六']

const displayValue = computed(() => props.modelValue)

const calendarDays = computed(() => {
  const days = []
  const firstDay = new Date(currentYear.value, currentMonth.value, 1)
  const lastDay = new Date(currentYear.value, currentMonth.value + 1, 0)
  const startDay = firstDay.getDay()

  // 上月的日期
  const prevMonthLastDay = new Date(currentYear.value, currentMonth.value, 0).getDate()
  for (let i = startDay - 1; i >= 0; i--) {
    const date = prevMonthLastDay - i
    days.push({
      date,
      fullDate: formatDate(new Date(currentYear.value, currentMonth.value - 1, date)),
      isOtherMonth: true,
      isToday: false,
      isSelected: false
    })
  }

  // 本月的日期
  const today = formatDate(new Date())
  for (let i = 1; i <= lastDay.getDate(); i++) {
    const fullDate = formatDate(new Date(currentYear.value, currentMonth.value, i))
    days.push({
      date: i,
      fullDate,
      isOtherMonth: false,
      isToday: fullDate === today,
      isSelected: fullDate === props.modelValue
    })
  }

  // 下月的日期
  const remaining = 42 - days.length
  for (let i = 1; i <= remaining; i++) {
    days.push({
      date: i,
      fullDate: formatDate(new Date(currentYear.value, currentMonth.value + 1, i)),
      isOtherMonth: true,
      isToday: false,
      isSelected: false
    })
  }

  return days
})

const toggle = () => {
  isOpen.value = !isOpen.value
  if (isOpen.value && props.modelValue) {
    const date = new Date(props.modelValue)
    currentYear.value = date.getFullYear()
    currentMonth.value = date.getMonth()
  }
}

const prevMonth = () => {
  if (currentMonth.value === 0) {
    currentMonth.value = 11
    currentYear.value--
  } else {
    currentMonth.value--
  }
}

const nextMonth = () => {
  if (currentMonth.value === 11) {
    currentMonth.value = 0
    currentYear.value++
  } else {
    currentMonth.value++
  }
}

const selectDate = (day) => {
  emit('update:modelValue', day.fullDate)
  emit('change', day.fullDate)
  isOpen.value = false
}

const selectToday = () => {
  const today = formatDate(new Date())
  emit('update:modelValue', today)
  emit('change', today)
  isOpen.value = false
}

const clear = () => {
  emit('update:modelValue', '')
  emit('change', '')
  isOpen.value = false
}

const handleClickOutside = (e) => {
  if (!e.target.closest('.g-date-picker')) {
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
.g-date-picker {
  position: relative;
  width: 100%;
}

.g-date-picker__trigger {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 8px 12px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  background: #fff;
  cursor: pointer;
}

.g-date-picker__trigger:hover {
  border-color: #c0c4cc;
}

.g-date-picker--open .g-date-picker__trigger {
  border-color: #409eff;
}

.g-date-picker__value {
  color: #606266;
  font-size: 14px;
}

.g-date-picker__dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.1);
  z-index: 100;
  width: 280px;
  padding: 12px;
}

.g-date-picker__header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.g-date-picker__header button {
  background: none;
  border: none;
  cursor: pointer;
  padding: 4px 8px;
  color: #606266;
}

.g-date-picker__header button:hover {
  color: #409eff;
}

.g-date-picker__weekdays {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  text-align: center;
  font-size: 12px;
  color: #606266;
  margin-bottom: 8px;
}

.g-date-picker__days {
  display: grid;
  grid-template-columns: repeat(7, 1fr);
  gap: 4px;
}

.g-date-picker__day {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 32px;
  font-size: 13px;
  color: #606266;
  cursor: pointer;
  border-radius: 4px;
  transition: all 0.2s;
}

.g-date-picker__day:hover {
  background: #f5f7fa;
}

.g-date-picker__day--other {
  color: #c0c4cc;
}

.g-date-picker__day--today {
  color: #409eff;
  font-weight: 600;
}

.g-date-picker__day--selected {
  background: #409eff;
  color: #fff;
}

.g-date-picker__footer {
  display: flex;
  justify-content: space-between;
  margin-top: 12px;
  padding-top: 12px;
  border-top: 1px solid #ebeef5;
}

.g-date-picker__footer button {
  background: none;
  border: none;
  color: #409eff;
  cursor: pointer;
  font-size: 13px;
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
