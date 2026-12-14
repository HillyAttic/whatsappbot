import { describe, it, expect } from 'vitest'
import { processMessage } from '@/lib/bot-flow'

describe('bot-flow.ts', () => {
  it('keeps client-selection button titles within the WhatsApp 20-char limit', async () => {
    const result = await processMessage('911234567890', 'hi', null, undefined, [
      { id: 'a', name: 'Fashion Forever Trends' }, // 22 chars — was rejecting the message
      { id: 'b', name: 'Fashion Forever' },
    ])

    expect(result.interactive?.type).toBe('button')
    const buttons = (result.interactive as Extract<NonNullable<typeof result.interactive>, { type: 'button' }>).buttons
    expect(buttons).toHaveLength(2)
    for (const b of buttons) expect(b.title.length).toBeLessThanOrEqual(20)
  })
})
