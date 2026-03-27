import { createFileRoute } from '@tanstack/react-router'
import { useEffect, useRef, useState } from 'react'
import type { CSSProperties, FormEvent, TouchEvent } from 'react'
import nightBackground from '../assets/bg-activate-night-image.png'
import bgActivateNightVideo from '../assets/bg-activate-night.mp4'
import washingActionNightVideo from '../assets/washing-action-night.mp4'
import wallClockImage from '../assets/clock.png'
import clockSetImage from '../assets/clock-set.png'
import galleryIcon from '../assets/gallery.png'
import galleryDialogImage from '../assets/Gallery-bg.png'
import numbersSprite from '../assets/Numbers.png'
import voiceClosedIcon from '../assets/voice-closed.png'
import voiceOpenIcon from '../assets/voice-opend.png'
import {
  collectibleTomatoIds,
  collectibleTomatoRegistry,
  specialTomatoAtlas,
} from '../config/tomato-collection-registry'
import type { CollectibleTomatoDefinition } from '../config/tomato-collection-registry'
import { siteConfig } from '../config/site-config'

export const Route = createFileRoute('/')({ component: App })

const PRESS_ANIMATION_MS = 320
const DEFAULT_MINUTES = '25'
const DEFAULT_SECONDS = '00'
const CLOCK_SET_ENTRY_MS = 560
const CLOCK_SET_EXIT_MS = 420
const GALLERY_ENTRY_MS = 560
const GALLERY_EXIT_MS = 420
const GALLERY_SWIPE_THRESHOLD = 44
const DIGIT_SPRITE_SHEET = { width: 768, height: 446 }
const DIGIT_RENDER_HEIGHT = 42
const SECONDS_PER_MINUTE = 60
const SECONDS_PER_HOUR = 60 * SECONDS_PER_MINUTE
const TIMER_TICK_MS = 250
const VIDEO_CROSSFADE_MS = 140
const GALLERY_TOMATO_MAX_WIDTH = 142
const GALLERY_TOMATO_MAX_HEIGHT = 174

type MenuAction = 'gallery' | 'voice'
type OverlayState = 'entering' | 'open' | 'closing' | 'closed'
type ClockDigit = '0' | '1' | '2' | '3' | '4' | '5' | '6' | '7' | '8' | '9'
type SessionState = 'idle' | 'running' | 'completed'
type VideoStage = 'idle' | 'activate-1' | 'activate-2' | 'washing'

type MenuButtonProps = {
  action: MenuAction
  icon: string
  isPressed: boolean
  label: string
  onPress: (action: MenuAction) => void
}

const DIGIT_SPRITES: Record<
  ClockDigit,
  { x: number; y: number; width: number; height: number }
> = {
  '0': { x: 78, y: 69, width: 62, height: 100 },
  '1': { x: 190, y: 69, width: 55, height: 99 },
  '2': { x: 295, y: 69, width: 60, height: 98 },
  '3': { x: 406, y: 69, width: 58, height: 97 },
  '4': { x: 511, y: 69, width: 70, height: 98 },
  '5': { x: 629, y: 69, width: 61, height: 98 },
  '6': { x: 80, y: 295, width: 62, height: 101 },
  '7': { x: 213, y: 296, width: 57, height: 98 },
  '8': { x: 339, y: 295, width: 60, height: 103 },
  '9': { x: 468, y: 294, width: 58, height: 101 },
}

function MenuButton({
  action,
  icon,
  isPressed,
  label,
  onPress,
}: MenuButtonProps) {
  return (
    <button
      type="button"
      className="scene-menu-action"
      aria-label={action}
      onClick={() => onPress(action)}
    >
      <img
        className="scene-menu-icon"
        src={icon}
        alt=""
        width={action === 'gallery' ? 256 : 334}
        height={action === 'gallery' ? 220 : 234}
        decoding="async"
        draggable={false}
        style={{
          animationName: isPressed ? 'menu-icon-bounce' : 'none',
        }}
      />
      <span className="scene-menu-label">{label}</span>
    </button>
  )
}

function ClockSpriteDigit({ digit }: { digit: ClockDigit }) {
  const sprite = DIGIT_SPRITES[digit]
  const scale = DIGIT_RENDER_HEIGHT / sprite.height

  return (
    <span
      className="clock-sprite-digit"
      aria-hidden="true"
      style={{
        width: `${sprite.width * scale}px`,
        height: `${sprite.height * scale}px`,
        backgroundImage: `url(${numbersSprite})`,
        backgroundSize: `${DIGIT_SPRITE_SHEET.width * scale}px ${DIGIT_SPRITE_SHEET.height * scale}px`,
        backgroundPosition: `-${sprite.x * scale}px -${sprite.y * scale}px`,
      }}
    />
  )
}

function GalleryTomatoSprite({
  tomato,
}: {
  tomato: CollectibleTomatoDefinition
}) {
  const frame = tomato.source.frame
  const scale = Math.min(
    GALLERY_TOMATO_MAX_WIDTH / frame.width,
    GALLERY_TOMATO_MAX_HEIGHT / frame.height,
  )

  return (
    <span
      className="gallery-tomato-sprite"
      aria-hidden="true"
      style={{
        width: `${frame.width * scale}px`,
        height: `${frame.height * scale}px`,
        backgroundImage: `url(${specialTomatoAtlas.src})`,
        backgroundSize: `${specialTomatoAtlas.width * scale}px ${specialTomatoAtlas.height * scale}px`,
        backgroundPosition: `-${frame.x * scale}px -${frame.y * scale}px`,
      }}
    />
  )
}

function sanitizeTimeInput(value: string) {
  return value.replace(/\D/g, '').slice(0, 2)
}

function padTimeInput(value: string, fallback: string, max: number) {
  if (value.length === 0) {
    return fallback
  }

  const normalized = Math.min(Number.parseInt(value, 10), max)

  if (Number.isNaN(normalized)) {
    return fallback
  }

  return normalized.toString().padStart(2, '0')
}

function getDurationSeconds(minutes: string, seconds: string) {
  return (
    Number.parseInt(minutes, 10) * SECONDS_PER_MINUTE +
    Number.parseInt(seconds, 10)
  )
}

export function App() {
  const [pressedAction, setPressedAction] = useState<MenuAction | null>(null)
  const [isVoiceOpen, setIsVoiceOpen] = useState(false)
  const [clockSetState, setClockSetState] = useState<OverlayState>('entering')
  const [sessionState, setSessionState] = useState<SessionState>('idle')
  const [galleryState, setGalleryState] = useState<OverlayState>('closed')
  const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0)
  const [isCollectionDevMode, setIsCollectionDevMode] = useState(true)
  const [minutesInput, setMinutesInput] = useState(DEFAULT_MINUTES)
  const [secondsInput, setSecondsInput] = useState(DEFAULT_SECONDS)
  const [countdownSeconds, setCountdownSeconds] = useState(
    25 * SECONDS_PER_MINUTE,
  )
  const [remainingMs, setRemainingMs] = useState<number | null>(null)
  const [videoStage, setVideoStage] = useState<VideoStage>('idle')
  const [videoSources, setVideoSources] = useState<[string | null, string | null]>([
    null,
    null,
  ])
  const [activeVideoLayer, setActiveVideoLayer] = useState<0 | 1>(0)
  const menuTimeoutRef = useRef<number | null>(null)
  const clockSetTimeoutRef = useRef<number | null>(null)
  const galleryTimeoutRef = useRef<number | null>(null)
  const sessionTimerRef = useRef<number | null>(null)
  const sessionStartedAtRef = useRef<number | null>(null)
  const videoSwapTimeoutRef = useRef<number | null>(null)
  const galleryViewportRef = useRef<HTMLDivElement | null>(null)
  const galleryTouchStartRef = useRef<number | null>(null)
  const videoLayerRefs = useRef<
    [HTMLVideoElement | null, HTMLVideoElement | null]
  >([null, null])
  const activeVideoLayerRef = useRef<0 | 1>(0)
  const videoStageRef = useRef<VideoStage>('idle')

  useEffect(() => {
    clockSetTimeoutRef.current = window.setTimeout(() => {
      setClockSetState('open')
    }, CLOCK_SET_ENTRY_MS)

    return () => {
      if (menuTimeoutRef.current !== null) {
        window.clearTimeout(menuTimeoutRef.current)
      }

      if (clockSetTimeoutRef.current !== null) {
        window.clearTimeout(clockSetTimeoutRef.current)
      }

      if (galleryTimeoutRef.current !== null) {
        window.clearTimeout(galleryTimeoutRef.current)
      }

      if (sessionTimerRef.current !== null) {
        window.clearInterval(sessionTimerRef.current)
      }

      if (videoSwapTimeoutRef.current !== null) {
        window.clearTimeout(videoSwapTimeoutRef.current)
      }
    }
  }, [])

  useEffect(() => {
    activeVideoLayerRef.current = activeVideoLayer
  }, [activeVideoLayer])

  useEffect(() => {
    videoStageRef.current = videoStage
  }, [videoStage])

  useEffect(() => {
    if (galleryState === 'closed') {
      return
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        closeGallery()
      }
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [galleryState])

  function triggerPress(action: MenuAction) {
    if (menuTimeoutRef.current !== null) {
      window.clearTimeout(menuTimeoutRef.current)
    }

    if (action === 'gallery') {
      openGallery()
    }

    if (action === 'voice') {
      setIsVoiceOpen((current) => !current)
    }

    setPressedAction(null)

    requestAnimationFrame(() => {
      setPressedAction(action)

      menuTimeoutRef.current = window.setTimeout(() => {
        setPressedAction(null)
      }, PRESS_ANIMATION_MS)
    })
  }

  function openGallery() {
    if (galleryTimeoutRef.current !== null) {
      window.clearTimeout(galleryTimeoutRef.current)
    }

    setCurrentGalleryIndex(0)
    setGalleryState('entering')

    galleryTimeoutRef.current = window.setTimeout(() => {
      setGalleryState('open')
    }, GALLERY_ENTRY_MS)
  }

  function closeGallery() {
    if (galleryState === 'closed' || galleryState === 'closing') {
      return
    }

    if (galleryTimeoutRef.current !== null) {
      window.clearTimeout(galleryTimeoutRef.current)
    }

    setGalleryState('closing')

    galleryTimeoutRef.current = window.setTimeout(() => {
      setGalleryState('closed')
    }, GALLERY_EXIT_MS)
  }

  function scrollGalleryToIndex(index: number) {
    setCurrentGalleryIndex(index)

    const viewport = galleryViewportRef.current

    if (!viewport) {
      return
    }

    const nextScrollLeft = viewport.clientWidth * index

    if (typeof viewport.scrollTo === 'function') {
      viewport.scrollTo({
        left: nextScrollLeft,
        behavior: 'smooth',
      })
      return
    }

    viewport.scrollLeft = nextScrollLeft
  }

  function handleGalleryScroll() {
    const viewport = galleryViewportRef.current

    if (!viewport || viewport.clientWidth === 0) {
      return
    }

    const nextIndex = Math.round(viewport.scrollLeft / viewport.clientWidth)

    if (nextIndex !== currentGalleryIndex) {
      setCurrentGalleryIndex(nextIndex)
    }
  }

  function handleGalleryTouchStart(event: TouchEvent<HTMLDivElement>) {
    galleryTouchStartRef.current = event.touches.item(0).clientX
  }

  function handleGalleryTouchEnd(event: TouchEvent<HTMLDivElement>) {
    const touchStartX = galleryTouchStartRef.current
    const touchEndX = event.changedTouches.item(0).clientX

    galleryTouchStartRef.current = null

    if (touchStartX === null) {
      return
    }

    const deltaX = touchStartX - touchEndX

    if (Math.abs(deltaX) < GALLERY_SWIPE_THRESHOLD) {
      return
    }

    if (
      deltaX > 0 &&
      currentGalleryIndex < collectibleTomatoRegistry.length - 1
    ) {
      scrollGalleryToIndex(currentGalleryIndex + 1)
    }

    if (deltaX < 0 && currentGalleryIndex > 0) {
      scrollGalleryToIndex(currentGalleryIndex - 1)
    }
  }

  function handleClockSetConfirm(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()

    let nextMinutes = padTimeInput(minutesInput, DEFAULT_MINUTES, 99)
    let nextSeconds = padTimeInput(secondsInput, DEFAULT_SECONDS, 59)

    if (nextMinutes === '00' && nextSeconds === '00') {
      nextMinutes = DEFAULT_MINUTES
      nextSeconds = DEFAULT_SECONDS
    }

    setMinutesInput(nextMinutes)
    setSecondsInput(nextSeconds)
    setCountdownSeconds(
      Number.parseInt(nextMinutes, 10) * 60 + Number.parseInt(nextSeconds, 10),
    )

    if (clockSetTimeoutRef.current !== null) {
      window.clearTimeout(clockSetTimeoutRef.current)
    }

    setClockSetState('closing')

    clockSetTimeoutRef.current = window.setTimeout(() => {
      setClockSetState('closed')
      startTimerSession(
        Number.parseInt(nextMinutes, 10) * SECONDS_PER_MINUTE +
          Number.parseInt(nextSeconds, 10),
      )
    }, CLOCK_SET_EXIT_MS)
  }

  function setVideoLayerRef(index: 0 | 1, node: HTMLVideoElement | null) {
    videoLayerRefs.current[index] = node
  }

  function pauseVideoLayer(index: 0 | 1) {
    const video = videoLayerRefs.current[index]

    if (!video) {
      return
    }

    video.pause()
  }

  function playVideoLayer(index: 0 | 1) {
    const video = videoLayerRefs.current[index]

    if (!video || !videoSources[index]) {
      return
    }

    if (video.readyState === 0) {
      video.load()
    }

    video.currentTime = 0

    const playback = video.play()
    if (playback && typeof playback.catch === 'function') {
      playback.catch(() => {})
    }
  }

  function transitionToVideoLayer(nextLayer: 0 | 1) {
    playVideoLayer(nextLayer)
    setActiveVideoLayer(nextLayer)

    if (videoSwapTimeoutRef.current !== null) {
      window.clearTimeout(videoSwapTimeoutRef.current)
    }

    videoSwapTimeoutRef.current = window.setTimeout(() => {
      pauseVideoLayer(nextLayer === 0 ? 1 : 0)
    }, VIDEO_CROSSFADE_MS)
  }

  function stopTimerSession() {
    if (sessionTimerRef.current !== null) {
      window.clearInterval(sessionTimerRef.current)
      sessionTimerRef.current = null
    }

    if (videoSwapTimeoutRef.current !== null) {
      window.clearTimeout(videoSwapTimeoutRef.current)
      videoSwapTimeoutRef.current = null
    }

    pauseVideoLayer(0)
    pauseVideoLayer(1)
    setSessionState('completed')
    setRemainingMs(0)
    setVideoStage('idle')
  }

  function startTimerSession(durationSeconds: number) {
    if (sessionTimerRef.current !== null) {
      window.clearInterval(sessionTimerRef.current)
    }

    const durationMs = durationSeconds * 1000
    sessionStartedAtRef.current = Date.now()
    setSessionState('running')
    setRemainingMs(durationMs)
    setVideoSources([bgActivateNightVideo, bgActivateNightVideo])
    setActiveVideoLayer(0)
    setVideoStage('activate-1')

    sessionTimerRef.current = window.setInterval(() => {
      const startedAt = sessionStartedAtRef.current

      if (startedAt === null) {
        return
      }

      const nextRemainingMs = Math.max(
        durationMs - (Date.now() - startedAt),
        0,
      )

      setRemainingMs(nextRemainingMs)

      if (nextRemainingMs === 0) {
        stopTimerSession()
      }
    }, TIMER_TICK_MS)
  }

  function handleVideoEnded(layerIndex: 0 | 1) {
    if (
      sessionState !== 'running' ||
      layerIndex !== activeVideoLayerRef.current
    ) {
      return
    }

    if (videoStageRef.current === 'activate-1') {
      setVideoStage('activate-2')
      setVideoSources([washingActionNightVideo, bgActivateNightVideo])
      transitionToVideoLayer(1)
      return
    }

    if (videoStageRef.current === 'activate-2') {
      setVideoStage('washing')
      transitionToVideoLayer(0)
    }
  }

  useEffect(() => {
    if (sessionState !== 'running') {
      return
    }

    playVideoLayer(activeVideoLayer)
  }, [activeVideoLayer, sessionState, videoSources])

  const previewMinutes = padTimeInput(minutesInput, DEFAULT_MINUTES, 99)
  const previewSeconds = padTimeInput(secondsInput, DEFAULT_SECONDS, 59)
  const isClockSetVisible = clockSetState !== 'closed'
  const isGalleryVisible = galleryState !== 'closed'
  const collectedTomatoIds = isCollectionDevMode ? collectibleTomatoIds : []
  const activeGalleryTomato =
    collectibleTomatoRegistry[currentGalleryIndex] ??
    collectibleTomatoRegistry[0]
  const displayDigits = `${previewMinutes}${previewSeconds}`.split(
    '',
  ) as ClockDigit[]
  const previewDurationSeconds = getDurationSeconds(
    previewMinutes,
    previewSeconds,
  )
  const activeClockMs = isClockSetVisible
    ? previewDurationSeconds * 1000
    : remainingMs ?? countdownSeconds * 1000
  const activeClockSeconds = activeClockMs / 1000
  const minuteHandRotation = (
    ((activeClockSeconds / SECONDS_PER_MINUTE) % 60) *
    6
  ).toFixed(3)
  const hourHandRotation = (
    ((activeClockSeconds % (12 * SECONDS_PER_HOUR)) / (12 * SECONDS_PER_HOUR)) *
    360
  ).toFixed(3)

  return (
    <>
      <main className="mobile-app-shell">
        <section className="mobile-stage">
          <div className="mobile-scene-background" aria-hidden="true">
            <img
              className="mobile-scene-background-poster"
              src={nightBackground}
              alt=""
              width={720}
              height={1290}
              fetchPriority="high"
              decoding="async"
              draggable={false}
            />
            {[0, 1].map((layer) => {
              const source = videoSources[layer]
              const isActiveLayer = activeVideoLayer === layer && source
              const shouldLoop =
                videoStage === 'washing' && source === washingActionNightVideo

              return (
                <video
                  key={layer}
                  ref={(node) => {
                    setVideoLayerRef(layer as 0 | 1, node)
                  }}
                  className="mobile-scene-video"
                  data-active={isActiveLayer ? 'true' : 'false'}
                  data-testid={`scene-video-layer-${layer}`}
                  src={source ?? undefined}
                  preload="auto"
                  playsInline
                  muted
                  loop={shouldLoop}
                  onEnded={() => handleVideoEnded(layer as 0 | 1)}
                />
              )
            })}
          </div>
          <div
            className="mobile-wall-clock"
            data-testid="wall-clock"
            style={
              {
                '--hour-hand-rotation': `${hourHandRotation}deg`,
                '--minute-hand-rotation': `${minuteHandRotation}deg`,
              } as CSSProperties
            }
          >
            <img
              className="mobile-wall-clock-face"
              src={wallClockImage}
              alt="Wall clock"
              width={768}
              height={761}
              decoding="async"
              draggable={false}
            />
            <span className="mobile-wall-clock-hand mobile-wall-clock-hand-hour" />
            <span className="mobile-wall-clock-hand mobile-wall-clock-hand-minute" />
            <span className="mobile-wall-clock-pin" />
          </div>
          <div className="mobile-scene-vignette" aria-hidden="true" />
          <div className="mobile-scene-gradient" aria-hidden="true" />
          <nav className="scene-menu" aria-label="Scene menu">
            <MenuButton
              action="gallery"
              icon={galleryIcon}
              isPressed={pressedAction === 'gallery'}
              label="gallery"
              onPress={triggerPress}
            />
            <div className="scene-menu-spacer" aria-hidden="true" />
            <MenuButton
              action="voice"
              icon={isVoiceOpen ? voiceOpenIcon : voiceClosedIcon}
              isPressed={pressedAction === 'voice'}
              label="voice"
              onPress={triggerPress}
            />
          </nav>
          {isClockSetVisible ? (
            <div
              className="clock-set-overlay"
              data-state={clockSetState}
              role="dialog"
              aria-modal="true"
              aria-label="Set timer"
            >
              <div className="clock-set-dialog" data-state={clockSetState}>
                <div className="clock-set-figure">
                  <img
                    className="clock-set-art"
                    src={clockSetImage}
                    alt=""
                    width={768}
                    height={809}
                    decoding="async"
                    draggable={false}
                  />
                  <div className="clock-set-display" aria-live="polite">
                    <div className="clock-set-digit-slot">
                      <ClockSpriteDigit digit={displayDigits[0]} />
                    </div>
                    <div className="clock-set-digit-slot">
                      <ClockSpriteDigit digit={displayDigits[1]} />
                    </div>
                    <div className="clock-set-colon" aria-hidden="true">
                      <span className="clock-set-colon-dot" />
                      <span className="clock-set-colon-dot" />
                    </div>
                    <div className="clock-set-digit-slot">
                      <ClockSpriteDigit digit={displayDigits[2]} />
                    </div>
                    <div className="clock-set-digit-slot">
                      <ClockSpriteDigit digit={displayDigits[3]} />
                    </div>
                  </div>
                </div>
                <form
                  className="clock-set-form"
                  onSubmit={handleClockSetConfirm}
                >
                  <div className="clock-set-input-row">
                    <input
                      className="clock-set-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      enterKeyHint="done"
                      aria-label="Minutes"
                      maxLength={2}
                      value={minutesInput}
                      onChange={(event) => {
                        setMinutesInput(sanitizeTimeInput(event.target.value))
                      }}
                      onBlur={() => {
                        setMinutesInput(
                          padTimeInput(minutesInput, DEFAULT_MINUTES, 99),
                        )
                      }}
                    />
                    <span className="clock-set-input-separator">:</span>
                    <input
                      className="clock-set-input"
                      type="text"
                      inputMode="numeric"
                      autoComplete="off"
                      enterKeyHint="done"
                      aria-label="Seconds"
                      maxLength={2}
                      value={secondsInput}
                      onChange={(event) => {
                        setSecondsInput(sanitizeTimeInput(event.target.value))
                      }}
                      onBlur={() => {
                        setSecondsInput(
                          padTimeInput(secondsInput, DEFAULT_SECONDS, 59),
                        )
                      }}
                    />
                  </div>
                  <button className="clock-set-confirm" type="submit">
                    confirm
                  </button>
                </form>
              </div>
            </div>
          ) : null}
          {isGalleryVisible ? (
            <div
              className="gallery-overlay"
              data-state={galleryState}
              role="dialog"
              aria-modal="true"
              aria-label="Gallery"
              onClick={closeGallery}
            >
              <div
                className="gallery-dialog"
                data-state={galleryState}
                onClick={(event) => event.stopPropagation()}
              >
                <div className="gallery-figure">
                  <img
                    className="gallery-art"
                    src={galleryDialogImage}
                    alt=""
                    width={768}
                    height={1376}
                    decoding="async"
                    draggable={false}
                  />
                  <h2 className="gallery-title">{activeGalleryTomato.name}</h2>
                  <button
                    className="gallery-dev-toggle"
                    type="button"
                    aria-pressed={isCollectionDevMode}
                    aria-label="切换开发者模式"
                    onClick={() => {
                      setIsCollectionDevMode((current) => !current)
                    }}
                  >
                    <span className="gallery-dev-toggle-label">开发者模式</span>
                    <span className="gallery-dev-toggle-state">
                      {isCollectionDevMode ? '已开' : '已关'}
                    </span>
                  </button>
                  <div
                    ref={galleryViewportRef}
                    className="gallery-card-viewport"
                    aria-label="Gallery cards"
                    onScroll={handleGalleryScroll}
                    onTouchStart={handleGalleryTouchStart}
                    onTouchEnd={handleGalleryTouchEnd}
                  >
                    <div className="gallery-card-track">
                      {collectibleTomatoRegistry.map((tomato) => {
                        const isCollected = collectedTomatoIds.includes(
                          tomato.id,
                        )

                        return (
                          <article
                            key={tomato.id}
                            className="gallery-card-page"
                            aria-label={tomato.name}
                          >
                            <div className="gallery-card-content">
                              {isCollected ? (
                                <GalleryTomatoSprite tomato={tomato} />
                              ) : (
                                <span className="gallery-card-unknown">?</span>
                              )}
                            </div>
                          </article>
                        )
                      })}
                    </div>
                  </div>
                  <div className="gallery-page-dots" aria-hidden="true">
                    {collectibleTomatoRegistry.map((tomato, index) => (
                      <span
                        key={tomato.id}
                        className="gallery-page-dot"
                        data-active={index === currentGalleryIndex}
                      />
                    ))}
                  </div>
                  <span className="gallery-page-count">
                    {currentGalleryIndex + 1}/{collectibleTomatoRegistry.length}
                  </span>
                </div>
              </div>
            </div>
          ) : null}
        </section>
      </main>

      <main className="desktop-only-layout">
        <section className="desktop-only-card">
          <p className="desktop-only-kicker">{siteConfig.name}</p>
          <h1 className="desktop-only-title">请在移动端体验</h1>
          <p className="desktop-only-copy">
            当前页面只适用于手机端，检测到当前宽度为非移动端范围。
          </p>
        </section>
      </main>
    </>
  )
}
