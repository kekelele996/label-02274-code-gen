/**
 * GDialog 组件测试
 * 注意：由于组件使用 Teleport，需要使用 attachTo 选项
 */
import { describe, it, expect, beforeEach, afterEach } from 'vitest'
import { mount } from '@vue/test-utils'
import GDialog from './GDialog.vue'

describe('GDialog', () => {
  let wrapper

  afterEach(() => {
    wrapper?.unmount()
    // 清理 teleport 到 body 的内容
    document.body.innerHTML = ''
  })

  it('visible为false时不应该渲染', () => {
    wrapper = mount(GDialog, {
      props: { visible: false, title: '测试弹窗' },
      attachTo: document.body
    })
    expect(document.querySelector('.g-dialog')).toBeNull()
  })

  it('visible为true时应该渲染', () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '测试弹窗' },
      attachTo: document.body
    })
    expect(document.querySelector('.g-dialog')).not.toBeNull()
  })

  it('应该显示标题', () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '弹窗标题' },
      attachTo: document.body
    })
    expect(document.querySelector('.g-dialog__title').textContent).toBe('弹窗标题')
  })

  it('应该渲染默认插槽内容', () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '测试' },
      slots: { default: '<p>弹窗内容</p>' },
      attachTo: document.body
    })
    expect(document.querySelector('.g-dialog__body').innerHTML).toContain('弹窗内容')
  })

  it('应该渲染footer插槽', () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '测试' },
      slots: { footer: '<button>确定</button>' },
      attachTo: document.body
    })
    expect(document.querySelector('.g-dialog__footer').innerHTML).toContain('确定')
  })

  it('点击关闭按钮应该触发关闭事件', async () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '测试' },
      attachTo: document.body
    })

    const closeBtn = document.querySelector('.g-dialog__close')
    closeBtn.click()
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('update:visible')).toBeTruthy()
    expect(wrapper.emitted('update:visible')[0]).toEqual([false])
  })

  it('点击遮罩层应该触发关闭事件', async () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '测试' },
      attachTo: document.body
    })

    const overlay = document.querySelector('.g-dialog-overlay')
    overlay.click()
    await wrapper.vm.$nextTick()

    expect(wrapper.emitted('update:visible')).toBeTruthy()
  })

  it('应该应用自定义宽度', () => {
    wrapper = mount(GDialog, {
      props: { visible: true, title: '测试', width: '600px' },
      attachTo: document.body
    })
    const dialog = document.querySelector('.g-dialog')
    expect(dialog.style.width).toBe('600px')
  })
})
