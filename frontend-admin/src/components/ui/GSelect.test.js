/**
 * GSelect 组件测试
 */
import { describe, it, expect, beforeEach } from 'vitest'
import { mount } from '@vue/test-utils'
import GSelect from './GSelect.vue'

describe('GSelect', () => {
  const options = [
    { label: '选项1', value: 'opt1' },
    { label: '选项2', value: 'opt2' },
    { label: '选项3', value: 'opt3' }
  ]

  it('应该渲染选择器', () => {
    const wrapper = mount(GSelect, {
      props: { options }
    })
    expect(wrapper.find('.g-select').exists()).toBe(true)
  })

  it('应该显示占位符', () => {
    const wrapper = mount(GSelect, {
      props: { options, placeholder: '请选择项目' }
    })
    expect(wrapper.find('.g-select__value').text()).toBe('请选择项目')
  })

  it('应该显示选中值的标签', () => {
    const wrapper = mount(GSelect, {
      props: { options, modelValue: 'opt2' }
    })
    expect(wrapper.find('.g-select__value').text()).toBe('选项2')
  })

  it('点击应该打开下拉菜单', async () => {
    const wrapper = mount(GSelect, {
      props: { options }
    })

    await wrapper.find('.g-select__trigger').trigger('click')
    expect(wrapper.find('.g-select__dropdown').exists()).toBe(true)
    expect(wrapper.classes()).toContain('g-select--open')
  })

  it('应该渲染所有选项', async () => {
    const wrapper = mount(GSelect, {
      props: { options }
    })

    await wrapper.find('.g-select__trigger').trigger('click')
    const optionElements = wrapper.findAll('.g-select__option')
    expect(optionElements.length).toBe(3)
  })

  it('选择选项应该触发事件', async () => {
    const wrapper = mount(GSelect, {
      props: { options }
    })

    await wrapper.find('.g-select__trigger').trigger('click')
    await wrapper.findAll('.g-select__option')[1].trigger('click')

    expect(wrapper.emitted('update:modelValue')).toBeTruthy()
    expect(wrapper.emitted('update:modelValue')[0]).toEqual(['opt2'])
    expect(wrapper.emitted('change')).toBeTruthy()
    expect(wrapper.emitted('change')[0]).toEqual(['opt2'])
  })

  it('选择后应该关闭下拉菜单', async () => {
    const wrapper = mount(GSelect, {
      props: { options }
    })

    await wrapper.find('.g-select__trigger').trigger('click')
    expect(wrapper.find('.g-select__dropdown').exists()).toBe(true)

    await wrapper.findAll('.g-select__option')[0].trigger('click')
    expect(wrapper.find('.g-select__dropdown').exists()).toBe(false)
  })

  it('选中项应该有高亮样式', async () => {
    const wrapper = mount(GSelect, {
      props: { options, modelValue: 'opt2' }
    })

    await wrapper.find('.g-select__trigger').trigger('click')
    const selectedOption = wrapper.findAll('.g-select__option')[1]
    expect(selectedOption.classes()).toContain('g-select__option--selected')
  })
})
