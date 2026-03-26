import {
  collectibleTomatoIds,
  collectibleTomatoRegistry,
  getCollectibleTomatoById,
  specialTomatoAtlas,
} from '../config/tomato-collection-registry'

import { describe, expect, it } from 'vitest'

describe('tomato collection registry', () => {
  it('registers all special collectible tomatos in atlas order', () => {
    expect(collectibleTomatoRegistry.map((tomato) => tomato.name)).toEqual([
      '皇冠番茄',
      '财宝番茄',
      '魔法番茄',
      '繁星番茄',
      '心形番茄',
      '璀璨番茄',
      '幽灵番茄',
      '典籍番茄',
      '月夜番茄',
      '庆典番茄',
      '至尊皇冠番茄',
    ])
  })

  it('keeps ids, sort order, and atlas slots aligned for future consumers', () => {
    expect(collectibleTomatoIds).toHaveLength(11)
    expect(specialTomatoAtlas).toMatchObject({
      width: 768,
      height: 1376,
      itemCount: 11,
    })
    expect(
      collectibleTomatoRegistry.every((tomato, index) => {
        const expectedOrder = index + 1

        return (
          tomato.sortOrder === expectedOrder &&
          tomato.source.atlasSlot === expectedOrder &&
          tomato.source.atlasId === specialTomatoAtlas.id &&
          tomato.source.frame.width > 0 &&
          tomato.source.frame.height > 0
        )
      }),
    ).toBe(true)
  })

  it('supports fast lookup by id', () => {
    expect(getCollectibleTomatoById('celebration')).toMatchObject({
      id: 'celebration',
      name: '庆典番茄',
      slug: 'celebration-tomato',
    })
  })

  it('assigns unlock rules to every tomato and preserves special event gates', () => {
    expect(
      collectibleTomatoRegistry.every(
        (tomato) => tomato.unlock.rules.length > 0,
      ),
    ).toBe(true)

    expect(getCollectibleTomatoById('heart').unlock).toMatchObject({
      type: 'seasonal',
      match: 'any',
    })

    expect(getCollectibleTomatoById('ghost').unlock.rules[0]).toMatchObject({
      kind: 'seasonal_event',
      eventId: 'halloween',
    })

    expect(getCollectibleTomatoById('supreme-crown').unlock).toMatchObject({
      type: 'achievement',
      match: 'all',
    })
  })
})
