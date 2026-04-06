/**
 * GButton 组件测试
 */
import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import GButton from './GButton.vue'

describe('GButton', () => {
  it('should render default button', () => {
    const wrapper = mount(GButton, {
      slots: { default: 'Click me' }
    })
    expect(wrapper.text()).toBe('Click me')
    expect(wrapper.classes()).toContain('g-button')
  })

  it('should render primary type', () => {
    const wrapper = mount(GButton, {
      props: { type: 'primary' },
      slots: { default: 'Primary' }
    })
    expect(wrapper.classes()).toContain('g-button--primary')
  })

  it('should render danger type', () => {
    const wrapper = mount(GButton, {
      props: { type: 'danger' },
      slots: { default: 'Danger' }
    })
    expect(wrapper.classes()).toContain('g-button--danger')
  })

  it('should be disabled when disabled prop is true', () => {
    const wrapper = mount(GButton, {
      props: { disabled: true },
      slots: { default: 'Disabled' }
    })
    expect(wrapper.attributes('disabled')).toBeDefined()
    expect(wrapper.classes()).toContain('g-button--disabled')
  })

  it('should emit click event', async () => {
    const wrapper = mount(GButton, {
      slots: { default: 'Click' }
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeTruthy()
  })

  it('should not emit click when disabled', async () => {
    const wrapper = mount(GButton, {
      props: { disabled: true },
      slots: { default: 'Disabled' }
    })
    await wrapper.trigger('click')
    expect(wrapper.emitted('click')).toBeFalsy()
  })
})
