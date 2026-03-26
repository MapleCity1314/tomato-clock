import tomatoAtlasImage from '../assets/tomatos.png'

export type CollectibleTomatoGroup = 'special'
export type CollectibleTomatoRarity = 'special'
export type CollectibleTomatoSourceKind = 'atlas'
export type CollectibleTomatoUnlockType =
  | 'random-drop'
  | 'achievement'
  | 'event'
  | 'seasonal'
  | 'unknown'

export type CollectibleTomatoUnlockMatch = 'any' | 'all'

export type CollectibleTomatoId =
  | 'crown'
  | 'treasure'
  | 'magic'
  | 'starry'
  | 'heart'
  | 'brilliant'
  | 'ghost'
  | 'tome'
  | 'moonlit'
  | 'celebration'
  | 'supreme-crown'

export type CollectibleTomatoAtlas = {
  id: string
  label: string
  src: string
  width: number
  height: number
  itemCount: number
  ordering: 'left-to-right'
  notes: string
}

export type CollectibleTomatoAtlasFrame = {
  x: number
  y: number
  width: number
  height: number
}

export type CollectibleTomatoDefinition = {
  id: CollectibleTomatoId
  slug: string
  name: string
  sortOrder: number
  group: CollectibleTomatoGroup
  rarity: CollectibleTomatoRarity
  isAvailable: boolean
  tags: string[]
  source: {
    kind: CollectibleTomatoSourceKind
    atlasId: string
    atlasSlot: number
    frame: CollectibleTomatoAtlasFrame
  }
  unlock: {
    type: CollectibleTomatoUnlockType
    hint: string | null
    match: CollectibleTomatoUnlockMatch
    rules: readonly CollectibleTomatoUnlockRule[]
  }
}

export type CollectibleTomatoUnlockRule =
  | {
      kind: 'session_complete_random'
      chance: number
      minFocusMinutes?: number
      requiresPerfectCompletion?: boolean
      timeWindow?: {
        startHour: number
        endHour: number
      }
    }
  | {
      kind: 'session_streak'
      target: number
      period: 'daily' | 'lifetime'
    }
  | {
      kind: 'completed_session_total'
      target: number
    }
  | {
      kind: 'seasonal_event'
      eventId: string
      label: string
      startMonthDay: string
      endMonthDay: string
      chance: number
    }
  | {
      kind: 'collect_all'
      requiredTomatoIds: readonly CollectibleTomatoId[]
    }

export const specialTomatoAtlas: CollectibleTomatoAtlas = {
  id: 'special-tomatos-v1',
  label: 'Special Collectible Tomatos',
  src: tomatoAtlasImage,
  width: 768,
  height: 1376,
  itemCount: 11,
  ordering: 'left-to-right',
  notes:
    'Slots follow the current atlas reading order from left to right, top to bottom. Future atlases can be added without changing item ids.',
}

export const collectibleTomatoRegistry = [
  {
    id: 'crown',
    slug: 'crown-tomato',
    name: '皇冠番茄',
    sortOrder: 1,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['crown', 'royal'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 1,
      frame: { x: 43, y: 132, width: 145, height: 200 },
    },
    unlock: {
      type: 'random-drop',
      hint: '完成一次 25 分钟以上专注后，有很低概率获得。',
      match: 'any',
      rules: [
        {
          kind: 'session_complete_random',
          chance: 0.018,
          minFocusMinutes: 25,
        },
      ],
    },
  },
  {
    id: 'treasure',
    slug: 'treasure-tomato',
    name: '财宝番茄',
    sortOrder: 2,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['treasure', 'chest'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 2,
      frame: { x: 219, y: 131, width: 170, height: 201 },
    },
    unlock: {
      type: 'random-drop',
      hint: '完成一次 35 分钟以上的完整专注后，有较低概率开出财宝番茄。',
      match: 'any',
      rules: [
        {
          kind: 'session_complete_random',
          chance: 0.012,
          minFocusMinutes: 35,
          requiresPerfectCompletion: true,
        },
      ],
    },
  },
  {
    id: 'magic',
    slug: 'magic-tomato',
    name: '魔法番茄',
    sortOrder: 3,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['magic', 'wizard'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 3,
      frame: { x: 405, y: 102, width: 152, height: 230 },
    },
    unlock: {
      type: 'random-drop',
      hint: '连续完成 3 次专注后，再完成一轮时有小概率触发魔法番茄。',
      match: 'all',
      rules: [
        {
          kind: 'session_streak',
          target: 3,
          period: 'daily',
        },
        {
          kind: 'session_complete_random',
          chance: 0.01,
          minFocusMinutes: 25,
        },
      ],
    },
  },
  {
    id: 'starry',
    slug: 'starry-tomato',
    name: '繁星番茄',
    sortOrder: 4,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['stars', 'night-sky'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 4,
      frame: { x: 586, y: 154, width: 145, height: 178 },
    },
    unlock: {
      type: 'random-drop',
      hint: '夜间完成专注时有概率获得繁星番茄。',
      match: 'any',
      rules: [
        {
          kind: 'session_complete_random',
          chance: 0.015,
          minFocusMinutes: 25,
          timeWindow: {
            startHour: 20,
            endHour: 4,
          },
        },
      ],
    },
  },
  {
    id: 'heart',
    slug: 'heart-tomato',
    name: '心形番茄',
    sortOrder: 5,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['heart', 'love'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 5,
      frame: { x: 44, y: 569, width: 147, height: 178 },
    },
    unlock: {
      type: 'seasonal',
      hint: '情人节或七夕活动期间完成专注，有概率获得心形番茄。',
      match: 'any',
      rules: [
        {
          kind: 'seasonal_event',
          eventId: 'valentines-day',
          label: '情人节',
          startMonthDay: '02-14',
          endMonthDay: '02-14',
          chance: 0.16,
        },
        {
          kind: 'seasonal_event',
          eventId: 'qixi-festival',
          label: '七夕',
          startMonthDay: '08-20',
          endMonthDay: '08-31',
          chance: 0.16,
        },
      ],
    },
  },
  {
    id: 'brilliant',
    slug: 'brilliant-tomato',
    name: '璀璨番茄',
    sortOrder: 6,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['brilliant', 'gem'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 6,
      frame: { x: 224, y: 568, width: 148, height: 179 },
    },
    unlock: {
      type: 'achievement',
      hint: '连续 3 次完美专注后，再完成一次 45 分钟以上专注，有极低概率获得。',
      match: 'all',
      rules: [
        {
          kind: 'session_streak',
          target: 3,
          period: 'daily',
        },
        {
          kind: 'session_complete_random',
          chance: 0.006,
          minFocusMinutes: 45,
          requiresPerfectCompletion: true,
        },
      ],
    },
  },
  {
    id: 'ghost',
    slug: 'ghost-tomato',
    name: '幽灵番茄',
    sortOrder: 7,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['ghost', 'mystery'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 7,
      frame: { x: 405, y: 566, width: 148, height: 181 },
    },
    unlock: {
      type: 'seasonal',
      hint: '万圣节活动期间完成夜间专注，有概率遇见幽灵番茄。',
      match: 'any',
      rules: [
        {
          kind: 'seasonal_event',
          eventId: 'halloween',
          label: '万圣节',
          startMonthDay: '10-28',
          endMonthDay: '11-03',
          chance: 0.18,
        },
      ],
    },
  },
  {
    id: 'tome',
    slug: 'tome-tomato',
    name: '典籍番茄',
    sortOrder: 8,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['book', 'archive'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 8,
      frame: { x: 578, y: 575, width: 151, height: 172 },
    },
    unlock: {
      type: 'achievement',
      hint: '单日完成 5 次专注后，再完成一轮即可解锁典籍番茄。',
      match: 'all',
      rules: [
        {
          kind: 'session_streak',
          target: 5,
          period: 'daily',
        },
        {
          kind: 'session_complete_random',
          chance: 1,
          minFocusMinutes: 25,
        },
      ],
    },
  },
  {
    id: 'moonlit',
    slug: 'moonlit-tomato',
    name: '月夜番茄',
    sortOrder: 9,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['moon', 'night'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 9,
      frame: { x: 76, y: 1064, width: 145, height: 171 },
    },
    unlock: {
      type: 'seasonal',
      hint: '中秋活动期间，夜间完成专注可较高概率获得月夜番茄。',
      match: 'any',
      rules: [
        {
          kind: 'seasonal_event',
          eventId: 'mid-autumn-festival',
          label: '中秋',
          startMonthDay: '09-15',
          endMonthDay: '09-30',
          chance: 0.24,
        },
        {
          kind: 'session_complete_random',
          chance: 0.012,
          minFocusMinutes: 25,
          timeWindow: {
            startHour: 21,
            endHour: 3,
          },
        },
      ],
    },
  },
  {
    id: 'celebration',
    slug: 'celebration-tomato',
    name: '庆典番茄',
    sortOrder: 10,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['celebration', 'festival'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 10,
      frame: { x: 311, y: 907, width: 147, height: 328 },
    },
    unlock: {
      type: 'event',
      hint: '新年、周年庆等庆典活动期间完成专注，有概率获得庆典番茄。',
      match: 'any',
      rules: [
        {
          kind: 'seasonal_event',
          eventId: 'new-year',
          label: '新年庆典',
          startMonthDay: '12-31',
          endMonthDay: '01-03',
          chance: 0.28,
        },
        {
          kind: 'seasonal_event',
          eventId: 'national-holiday',
          label: '庆典周',
          startMonthDay: '10-01',
          endMonthDay: '10-07',
          chance: 0.22,
        },
      ],
    },
  },
  {
    id: 'supreme-crown',
    slug: 'supreme-crown-tomato',
    name: '至尊皇冠番茄',
    sortOrder: 11,
    group: 'special',
    rarity: 'special',
    isAvailable: true,
    tags: ['crown', 'legendary'],
    source: {
      kind: 'atlas',
      atlasId: specialTomatoAtlas.id,
      atlasSlot: 11,
      frame: { x: 548, y: 1022, width: 146, height: 213 },
    },
    unlock: {
      type: 'achievement',
      hint: '集齐其余 10 种特殊番茄后，总计完成 100 次专注，才能获得至尊皇冠番茄。',
      match: 'all',
      rules: [
        {
          kind: 'collect_all',
          requiredTomatoIds: [
            'crown',
            'treasure',
            'magic',
            'starry',
            'heart',
            'brilliant',
            'ghost',
            'tome',
            'moonlit',
            'celebration',
          ],
        },
        {
          kind: 'completed_session_total',
          target: 100,
        },
      ],
    },
  },
] as const satisfies readonly CollectibleTomatoDefinition[]

export const collectibleTomatoRegistryById = collectibleTomatoRegistry.reduce<
  Record<CollectibleTomatoId, CollectibleTomatoDefinition>
>(
  (registry, tomato) => {
    registry[tomato.id] = tomato
    return registry
  },
  {} as Record<CollectibleTomatoId, CollectibleTomatoDefinition>,
)

export const collectibleTomatoIds = collectibleTomatoRegistry.map(
  (tomato) => tomato.id,
) as readonly CollectibleTomatoId[]

export function getCollectibleTomatoById(id: CollectibleTomatoId) {
  return collectibleTomatoRegistryById[id]
}
