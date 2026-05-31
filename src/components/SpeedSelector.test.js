import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import SpeedSelector from './SpeedSelector.vue'

describe('SpeedSelector', () => {
  it('emits update:wpm when a preset is clicked', async () => {
    const wrapper = mount(SpeedSelector, { props: { wpm: 300 } })
    await wrapper.find('[data-preset="fast"]').trigger('click')
    expect(wrapper.emitted('update:wpm')[0]).toEqual([450])
  })

  it('emits update:wpm from the custom input', async () => {
    const wrapper = mount(SpeedSelector, { props: { wpm: 300 } })
    const input = wrapper.find('input[type="number"]')
    await input.setValue(500)
    expect(wrapper.emitted('update:wpm').at(-1)).toEqual([500])
  })
})
