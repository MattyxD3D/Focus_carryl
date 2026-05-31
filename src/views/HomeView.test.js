import { describe, it, expect, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import HomeView from './HomeView.vue'
import { sessionInput } from '../store/sessionInput'

const push = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

describe('HomeView', () => {
  it('disables Start when no text is entered', () => {
    const wrapper = mount(HomeView)
    expect(wrapper.find('[data-test="start"]').attributes('disabled')).toBeDefined()
  })

  it('stores text + wpm and navigates to the reader on Start', async () => {
    const wrapper = mount(HomeView)
    await wrapper.find('textarea').setValue('hello world')
    await wrapper.find('[data-test="start"]').trigger('click')
    expect(sessionInput.text).toBe('hello world')
    expect(push).toHaveBeenCalledWith({ name: 'reader' })
  })
})
