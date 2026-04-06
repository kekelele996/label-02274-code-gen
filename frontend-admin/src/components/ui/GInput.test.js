/**
 * GInput 组件测试
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import GInput from './GInput.vue'

describe('GInput', () => {
  it('should render input element', () => {
    const wrapper = mount(GInput)
    expect(wrapper.find('input').exists()).toBe(true)
  })

  it('should bind modelValue', () => {
    const wrapper = mount(GInput, {
      props: { modelValue: 'test value' }
    })
    expect(wrapper.find('input').element.value).toBe('test value')
  })

  it('should emit update:modelValue on input', async () => {
    const wrapper = mount(GInput)
    await wrapper.find('input').setValue('new value')
    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['new value'])
  })

  it('should render placeholder', () => {
    const wrapper = mount(GInput, {
      props: { placeholder: 'Enter text...' }
    })
    expect(wrapper.find('input').attributes('placeholder')).toBe('Enter text...')
  })

  it('should be disabled when disabled prop is true', () => {
    const wrapper = mount(GInput, {
      props: { disabled: true }
    })
    expect(wrapper.find('input').attributes('disabled')).toBeDefined()
  })

  it('should render textarea when type is textarea', () => {
    const wrapper = mount(GInput, {
      props: { type: 'textarea' }
    })
    expect(wrapper.find('textarea').exists()).toBe(true)
    expect(wrapper.find('input').exists()).toBe(false)
  })
})
