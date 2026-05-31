import { describe, it, expect, beforeEach, vi } from 'vitest'
import { mount } from '@vue/test-utils'
import HomeView from './HomeView.vue'
import { sessionInput } from '../store/sessionInput'

const push = vi.fn()
vi.mock('vue-router', () => ({ useRouter: () => ({ push }) }))

// router-link is not registered (vue-router is mocked), so stub it.
const mountOptions = { global: { stubs: { 'router-link': true } } }

beforeEach(() => push.mockClear())

describe('HomeView', () => {
  it('disables Start when no text is entered', () => {
    const wrapper = mount(HomeView, mountOptions)
    expect(wrapper.find('[data-test="start"]').attributes('disabled')).toBeDefined()
  })

  it('stores text + wpm and navigates to the reader on Start', async () => {
    const wrapper = mount(HomeView, mountOptions)
    await wrapper.find('textarea').setValue('hello world')
    await wrapper.find('[data-test="start"]').trigger('click')
    expect(sessionInput.text).toBe('hello world')
    expect(push).toHaveBeenCalledWith({ name: 'reader' })
  })
})
