import { describe, it, expect } from 'vitest'
import { mount } from '@vue/test-utils'
import ReaderDisplay from './ReaderDisplay.vue'

describe('ReaderDisplay', () => {
  it('renders before/pivot/after spans for a word', () => {
    // 'reading' len 7 -> orpIndex 2 -> pivot 'a'
    const wrapper = mount(ReaderDisplay, { props: { word: 'reading' } })
    expect(wrapper.find('.orp-before').text()).toBe('re')
    expect(wrapper.find('.orp-pivot').text()).toBe('a')
    expect(wrapper.find('.orp-after').text()).toBe('ding')
  })

  it('renders empty spans when word is empty', () => {
    const wrapper = mount(ReaderDisplay, { props: { word: '' } })
    expect(wrapper.find('.orp-pivot').text()).toBe('')
  })
})
