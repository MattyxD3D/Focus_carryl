import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ProgressBar from './ProgressBar.vue'

describe('ProgressBar', () => {
  it('sets the fill width to the percent prop', () => {
    const wrapper = mount(ProgressBar, { props: { percent: 42 } })
    expect(wrapper.find('.bar-fill').attributes('style')).toContain('width: 42%')
    expect(wrapper.text()).toContain('42%')
  })
})
