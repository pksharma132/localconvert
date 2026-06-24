import { FFmpeg, FFFSType } from '@ffmpeg/ffmpeg'
import type { ReactElement } from 'react'
import { useEffect, useMemo, useRef, useState } from 'react'
import coreURL from '@ffmpeg/core?url'
import wasmURL from '@ffmpeg/core/wasm?url'
import './App.css'

type IconName =
  | 'advanced'
  | 'audio'
  | 'chevron'
  | 'clock'
  | 'compress'
  | 'crop'
  | 'download'
  | 'file'
  | 'folder'
  | 'github'
  | 'image'
  | 'info'
  | 'play'
  | 'remove'
  | 'resize'
  | 'shield'
  | 'spark'
  | 'sun'
  | 'upload'

type IconProps = {
  name: IconName
  size?: number
  strokeWidth?: number
}

type OutputFormat = 'mp4' | 'webm' | 'mp3'
type Quality = 'high' | 'balanced' | 'small'
type ConversionStatus = 'idle' | 'loading' | 'ready' | 'converting' | 'done' | 'error'
type Theme = 'light' | 'dark'
type ToolAction = 'mp3' | 'compress' | 'trim' | 'resize' | 'frames' | 'info'
type CommandAttempt = {
  args: string[]
  label: string
}

type VideoMetadata = {
  duration?: number
  width?: number
  height?: number
}

const ffmpeg = new FFmpeg()
const maxBrowserInputBytes = 750 * 1024 * 1024
const ffmpegLoadTimeoutMs = 45000
const repositoryUrl = 'https://github.com/pksharma132/localconvert'

const outputFormats: Record<OutputFormat, { label: string; mime: string; extension: string }> = {
  mp4: { label: 'MP4 (Video)', mime: 'video/mp4', extension: 'mp4' },
  webm: { label: 'WebM (Video)', mime: 'video/webm', extension: 'webm' },
  mp3: { label: 'MP3 (Audio)', mime: 'audio/mpeg', extension: 'mp3' },
}

const qualityLabels: Record<Quality, string> = {
  high: 'High quality',
  balanced: 'Balanced',
  small: 'Small file',
}

const features = [
  { icon: 'shield', title: 'No Uploads', copy: 'Your files stay local' },
  { icon: 'folder', title: '100% Private', copy: 'No tracking, ever' },
  { icon: 'spark', title: 'Local Engine', copy: 'Powered by FFmpeg.wasm' },
] satisfies Array<{ icon: IconName; title: string; copy: string }>

const actions = [
  { action: 'mp3', icon: 'audio', title: 'Convert to MP3', copy: 'Extract audio' },
  { action: 'compress', icon: 'compress', title: 'Compress Video', copy: 'Reduce file size' },
  { action: 'trim', icon: 'crop', title: 'Trim Video', copy: 'Cut to length' },
  { action: 'resize', icon: 'resize', title: 'Resize Video', copy: 'Change resolution' },
  { action: 'frames', icon: 'image', title: 'Extract Frames', copy: 'Get video thumbnails' },
  { action: 'info', icon: 'info', title: 'Video Info', copy: 'View metadata' },
] satisfies Array<{ action: ToolAction; icon: IconName; title: string; copy: string }>

function getInitialTheme(): Theme {
  const savedTheme = window.localStorage.getItem('localconvert-theme')
  if (savedTheme === 'light' || savedTheme === 'dark') return savedTheme

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light'
}

function Icon({ name, size = 24, strokeWidth = 2 }: IconProps) {
  const common = {
    width: size,
    height: size,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  const paths: Record<IconName, ReactElement> = {
    advanced: (
      <>
        <path d="M12 15.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z" />
        <path d="M19.4 15a1.8 1.8 0 0 0 .36 1.98l.05.05a2.1 2.1 0 0 1-2.96 2.96l-.05-.05a1.8 1.8 0 0 0-1.98-.36 1.8 1.8 0 0 0-1.1 1.65V21.4a2.1 2.1 0 0 1-4.2 0v-.08a1.8 1.8 0 0 0-1.18-1.74 1.8 1.8 0 0 0-1.98.36l-.05.05a2.1 2.1 0 0 1-2.96-2.96l.05-.05A1.8 1.8 0 0 0 3.76 15a1.8 1.8 0 0 0-1.65-1.1H2a2.1 2.1 0 0 1 0-4.2h.08a1.8 1.8 0 0 0 1.68-1.18 1.8 1.8 0 0 0-.36-1.98l-.05-.05a2.1 2.1 0 0 1 2.96-2.96l.05.05a1.8 1.8 0 0 0 1.98.36H8.4a1.8 1.8 0 0 0 1.1-1.65V2.2a2.1 2.1 0 0 1 4.2 0v.08a1.8 1.8 0 0 0 1.1 1.65 1.8 1.8 0 0 0 1.98-.36l.05-.05a2.1 2.1 0 0 1 2.96 2.96l-.05.05a1.8 1.8 0 0 0-.36 1.98v.08a1.8 1.8 0 0 0 1.65 1.1h.08a2.1 2.1 0 0 1 0 4.2h-.08A1.8 1.8 0 0 0 19.4 15Z" />
      </>
    ),
    audio: (
      <>
        <path d="M9 18V5l11-2v13" />
        <circle cx="6" cy="18" r="3" />
        <circle cx="17" cy="16" r="3" />
      </>
    ),
    chevron: <path d="m6 9 6 6 6-6" />,
    clock: (
      <>
        <circle cx="12" cy="12" r="9" />
        <path d="M12 7v5l3 2" />
      </>
    ),
    compress: (
      <>
        <path d="M8 3v5H3" />
        <path d="M16 3v5h5" />
        <path d="M8 21v-5H3" />
        <path d="M16 21v-5h5" />
        <path d="M3 3l5 5" />
        <path d="m16 8 5-5" />
        <path d="m3 21 5-5" />
        <path d="m16 16 5 5" />
      </>
    ),
    crop: (
      <>
        <path d="M6 2v14a2 2 0 0 0 2 2h14" />
        <path d="M18 22V8a2 2 0 0 0-2-2H2" />
      </>
    ),
    download: (
      <>
        <path d="M12 3v12" />
        <path d="m7 10 5 5 5-5" />
        <path d="M5 21h14" />
      </>
    ),
    file: (
      <>
        <path d="M14 2H7a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7Z" />
        <path d="M14 2v5h5" />
      </>
    ),
    folder: (
      <>
        <path d="M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z" />
        <path d="M3 11h18" />
      </>
    ),
    github: (
      <>
        <path d="M15 22v-4a4.8 4.8 0 0 0-1-3.5c3 0 6-2 6-5.5a4.3 4.3 0 0 0-1.2-3c.1-.5.5-2.2-.2-3 0 0-1.2-.5-3.8 1.4a13.4 13.4 0 0 0-6.8 0C5.4 2.5 4.2 3 4.2 3c-.7.8-.3 2.5-.2 3A4.3 4.3 0 0 0 2.8 9c0 3.5 3 5.5 6 5.5A4.8 4.8 0 0 0 8 18v4" />
        <path d="M8 18c-4.5 1.8-5-2-7-2" />
      </>
    ),
    image: (
      <>
        <rect x="3" y="3" width="18" height="18" rx="2" />
        <circle cx="9" cy="9" r="2" />
        <path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21" />
      </>
    ),
    info: (
      <>
        <circle cx="12" cy="12" r="10" />
        <path d="M12 16v-4" />
        <path d="M12 8h.01" />
      </>
    ),
    play: <path d="m8 5 12 7-12 7Z" />,
    remove: (
      <>
        <path d="M3 6h18" />
        <path d="M8 6V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        <path d="m19 6-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
        <path d="M10 11v6" />
        <path d="M14 11v6" />
      </>
    ),
    resize: (
      <>
        <path d="M15 3h6v6" />
        <path d="m21 3-7 7" />
        <path d="M9 21H3v-6" />
        <path d="m3 21 7-7" />
        <path d="M21 15v4a2 2 0 0 1-2 2h-4" />
        <path d="M3 9V5a2 2 0 0 1 2-2h4" />
      </>
    ),
    shield: (
      <>
        <path d="M20 13c0 5-3.5 7.5-8 9-4.5-1.5-8-4-8-9V5l8-3 8 3Z" />
        <path d="m9 12 2 2 4-5" />
      </>
    ),
    spark: <path d="m13 2-9 13h7l-1 7 9-13h-7Z" />,
    sun: (
      <>
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2" />
        <path d="M12 20v2" />
        <path d="m4.93 4.93 1.41 1.41" />
        <path d="m17.66 17.66 1.41 1.41" />
        <path d="M2 12h2" />
        <path d="M20 12h2" />
        <path d="m6.34 17.66-1.41 1.41" />
        <path d="m19.07 4.93-1.41 1.41" />
      </>
    ),
    upload: (
      <>
        <path d="M12 17V7" />
        <path d="m7 12 5-5 5 5" />
        <path d="M20 17.6A5 5 0 0 0 17 8h-1.3A7 7 0 1 0 5 16.9" />
      </>
    ),
  }

  return <svg {...common}>{paths[name]}</svg>
}

function formatBytes(bytes: number) {
  if (!bytes) return '0 B'

  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  const value = bytes / 1024 ** index

  return `${value.toFixed(value >= 10 || index === 0 ? 0 : 1)} ${units[index]}`
}

function formatDuration(seconds?: number) {
  if (!seconds || Number.isNaN(seconds)) return '--:--'

  const rounded = Math.round(seconds)
  const minutes = Math.floor(rounded / 60)
  const hours = Math.floor(minutes / 60)
  const displayMinutes = hours ? minutes % 60 : minutes
  const displaySeconds = rounded % 60

  if (hours) {
    return `${hours}:${String(displayMinutes).padStart(2, '0')}:${String(displaySeconds).padStart(2, '0')}`
  }

  return `${String(displayMinutes).padStart(2, '0')}:${String(displaySeconds).padStart(2, '0')}`
}

function browserLimitMessage(fileSize: number) {
  return `This file is ${formatBytes(fileSize)}. Browser-based FFmpeg is limited to files under ${formatBytes(
    maxBrowserInputBytes,
  )}; larger videos need native FFmpeg.`
}

function outputName(fileName: string, format: OutputFormat) {
  const base = fileName.replace(/\.[^/.]+$/, '') || 'converted'
  return `${base}.${outputFormats[format].extension}`
}

function inputExtension(fileName: string) {
  const extension = fileName.match(/\.([a-z0-9]+)$/i)?.[1]
  return extension ? extension.toLowerCase() : 'bin'
}

function buildCommandAttempts(
  inputName: string,
  outputFileName: string,
  format: OutputFormat,
  quality: Quality,
): CommandAttempt[] {
  if (format === 'mp3') {
    const vbrQuality = quality === 'small' ? '6' : quality === 'balanced' ? '4' : '2'
    return [
      {
        label: `Extracting audio as MP3 (${qualityLabels[quality]})`,
        args: [
          '-i',
          inputName,
          '-map',
          '0:a:0',
          '-vn',
          '-codec:a',
          'libmp3lame',
          '-q:a',
          vbrQuality,
          outputFileName,
        ],
      },
    ]
  }

  if (format === 'webm') {
    const crf = quality === 'small' ? '42' : quality === 'balanced' ? '36' : '30'
    return [
      {
        label: `Converting to WebM (${qualityLabels[quality]})`,
        args: [
          '-i',
          inputName,
          '-map',
          '0:v:0?',
          '-map',
          '0:a:0?',
          '-c:v',
          'libvpx',
          '-deadline',
          'realtime',
          '-cpu-used',
          '8',
          '-crf',
          crf,
          '-b:v',
          '0',
          '-c:a',
          'libopus',
          outputFileName,
        ],
      },
    ]
  }

  const crf = quality === 'small' ? '30' : quality === 'balanced' ? '25' : '20'
  return [
    {
      label: 'Remuxing to MP4 without re-encoding',
      args: [
        '-i',
        inputName,
        '-map',
        '0:v:0?',
        '-map',
        '0:a:0?',
        '-c',
        'copy',
        outputFileName,
      ],
    },
    {
      label: `Re-encoding to MP4 (${qualityLabels[quality]})`,
      args: [
        '-i',
        inputName,
        '-map',
        '0:v:0?',
        '-map',
        '0:a:0?',
        '-c:v',
        'libx264',
        '-preset',
        'ultrafast',
        '-crf',
        crf,
        '-c:a',
        'aac',
        '-b:a',
        quality === 'small' ? '96k' : quality === 'balanced' ? '128k' : '160k',
        outputFileName,
      ],
    },
  ]
}

function App() {
  const fileInputRef = useRef<HTMLInputElement | null>(null)
  const latestLogRef = useRef('')
  const [theme, setTheme] = useState<Theme>(getInitialTheme)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [metadata, setMetadata] = useState<VideoMetadata>({})
  const [outputFormat, setOutputFormat] = useState<OutputFormat>('mp4')
  const [quality, setQuality] = useState<Quality>('balanced')
  const [status, setStatus] = useState<ConversionStatus>('idle')
  const [progress, setProgress] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [error, setError] = useState('')
  const [downloadUrl, setDownloadUrl] = useState('')
  const [downloadName, setDownloadName] = useState('')
  const [conversionLabel, setConversionLabel] = useState('')

  const isBusy = status === 'loading' || status === 'converting'
  const selectedOutput = outputFormats[outputFormat]
  const fileTooLarge = selectedFile ? selectedFile.size > maxBrowserInputBytes : false
  const canConvert = Boolean(selectedFile) && !isBusy && !fileTooLarge
  const videoUrl = useMemo(
    () => (selectedFile ? URL.createObjectURL(selectedFile) : ''),
    [selectedFile],
  )

  const metadataItems = [
    { icon: 'file', label: selectedFile ? formatBytes(selectedFile.size) : '--' },
    { icon: 'clock', label: formatDuration(metadata.duration) },
    {
      icon: 'resize',
      label: metadata.width && metadata.height ? `${metadata.width}x${metadata.height}` : 'Unknown',
    },
  ] satisfies Array<{ icon: IconName; label: string }>

  useEffect(() => {
    document.documentElement.dataset.theme = theme
    window.localStorage.setItem('localconvert-theme', theme)
  }, [theme])

  useEffect(() => {
    return () => {
      if (videoUrl) URL.revokeObjectURL(videoUrl)
    }
  }, [videoUrl])

  useEffect(() => {
    return () => {
      if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    }
  }, [downloadUrl])

  useEffect(() => {
    if (!videoUrl) {
      setMetadata({})
      return
    }

    const media = document.createElement(selectedFile?.type.startsWith('audio/') ? 'audio' : 'video')
    media.preload = 'metadata'
    media.src = videoUrl
    media.onloadedmetadata = () => {
      const video = media instanceof HTMLVideoElement ? media : null
      setMetadata({
        duration: media.duration,
        width: video?.videoWidth,
        height: video?.videoHeight,
      })
    }
  }, [selectedFile, videoUrl])

  useEffect(() => {
    const handleProgress = ({ progress: nextProgress }: { progress: number }) => {
      if (Number.isFinite(nextProgress)) {
        setProgress(Math.min(99, Math.max(0, Math.round(nextProgress * 100))))
      }
    }

    const handleLog = ({ message }: { message: string }) => {
      if (message.trim()) latestLogRef.current = message
    }

    ffmpeg.on('log', handleLog)
    ffmpeg.on('progress', handleProgress)
    return () => {
      ffmpeg.off('log', handleLog)
      ffmpeg.off('progress', handleProgress)
    }
  }, [])

  function resetResult() {
    if (downloadUrl) URL.revokeObjectURL(downloadUrl)
    setDownloadUrl('')
    setDownloadName('')
    setConversionLabel('')
    setError('')
    setProgress(0)
  }

  function handleFile(file?: File) {
    if (!file) return

    resetResult()
    setSelectedFile(file)
    if (file.size > maxBrowserInputBytes) {
      setError(browserLimitMessage(file.size))
      setStatus('error')
      return
    }

    setStatus('ready')
  }

  function handleOutputFormat(format: OutputFormat) {
    resetResult()
    setOutputFormat(format)
    setStatus(selectedFile ? 'ready' : 'idle')
  }

  function handleQuality(nextQuality: Quality) {
    resetResult()
    setQuality(nextQuality)
    setStatus(selectedFile ? 'ready' : 'idle')
  }

  function handleToolAction(action: ToolAction) {
    resetResult()

    if (action === 'mp3') {
      setOutputFormat('mp3')
      setQuality('balanced')
      setStatus(selectedFile ? 'ready' : 'idle')
      return
    }

    if (action === 'compress') {
      setOutputFormat('mp4')
      setQuality('small')
      setStatus(selectedFile ? 'ready' : 'idle')
      return
    }

    if (action === 'info') {
      setStatus(selectedFile ? 'ready' : 'idle')
      return
    }

    setStatus('error')
    setError('This tool is planned next. The current MVP supports format conversion and compression presets.')
  }

  function removeFile() {
    resetResult()
    setSelectedFile(null)
    setMetadata({})
    setStatus('idle')

    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  async function loadFFmpeg() {
    if (ffmpeg.loaded) return

    setStatus('loading')
    setProgress(0)
    const controller = new AbortController()
    const timeoutId = window.setTimeout(() => controller.abort(), ffmpegLoadTimeoutMs)

    try {
      await ffmpeg.load({ coreURL, wasmURL }, { signal: controller.signal })
    } catch (caughtError) {
      ffmpeg.terminate()
      if (caughtError instanceof DOMException && caughtError.name === 'AbortError') {
        throw new Error('FFmpeg engine took too long to load. Refresh the page and try again.')
      }

      throw caughtError
    } finally {
      window.clearTimeout(timeoutId)
    }
  }

  async function convertFile() {
    if (!selectedFile || isBusy) return

    if (selectedFile.size > maxBrowserInputBytes) {
      setError(browserLimitMessage(selectedFile.size))
      setStatus('error')
      return
    }

    resetResult()
    const mountPoint = `/input-${Date.now()}`
    const inputName = `${mountPoint}/${selectedFile.name || `input.${inputExtension(selectedFile.name)}`}`
    const nextDownloadName = outputName(selectedFile.name, outputFormat)
    const outputFileName = `output.${selectedOutput.extension}`

    try {
      latestLogRef.current = ''
      await loadFFmpeg()
      setStatus('converting')
      setProgress(1)

      await Promise.allSettled([ffmpeg.deleteFile(outputFileName), ffmpeg.deleteDir(mountPoint)])
      await ffmpeg.createDir(mountPoint)
      await ffmpeg.mount(FFFSType.WORKERFS, { files: [selectedFile] }, mountPoint)
      const commandAttempts = buildCommandAttempts(inputName, outputFileName, outputFormat, quality)
      let exitCode = 1

      for (const [index, command] of commandAttempts.entries()) {
        latestLogRef.current = ''
        setConversionLabel(command.label)
        await Promise.allSettled([ffmpeg.deleteFile(outputFileName)])
        exitCode = await ffmpeg.exec(command.args)

        if (exitCode === 0) break
        if (index === commandAttempts.length - 1) break
      }

      if (exitCode !== 0) {
        throw new Error(latestLogRef.current || 'FFmpeg could not complete this conversion.')
      }

      const files = await ffmpeg.listDir('/')
      const outputExists = files.some((file) => file.name === outputFileName)

      if (!outputExists) {
        throw new Error(latestLogRef.current || 'FFmpeg finished without creating an output file.')
      }

      const data = await ffmpeg.readFile(outputFileName)
      const bytes = data instanceof Uint8Array ? data : new TextEncoder().encode(data)
      const outputBuffer = bytes.buffer.slice(
        bytes.byteOffset,
        bytes.byteOffset + bytes.byteLength,
      ) as ArrayBuffer
      const blob = new Blob([outputBuffer], { type: selectedOutput.mime })
      const nextDownloadUrl = URL.createObjectURL(blob)

      setDownloadUrl(nextDownloadUrl)
      setDownloadName(nextDownloadName)
      setConversionLabel('')
      setProgress(100)
      setStatus('done')

      await Promise.allSettled([
        ffmpeg.deleteFile(outputFileName),
        ffmpeg.unmount(mountPoint),
        ffmpeg.deleteDir(mountPoint),
      ])
    } catch (caughtError) {
      setStatus('error')
      setConversionLabel('')
      setError(caughtError instanceof Error ? caughtError.message : 'Conversion failed.')
      await Promise.allSettled([
        ffmpeg.deleteFile(outputFileName),
        ffmpeg.unmount(mountPoint),
        ffmpeg.deleteDir(mountPoint),
      ])
    }
  }

  return (
    <main className="app-shell">
      <header className="site-header">
        <a className="brand" href="/" aria-label="LocalConvert home">
          <span className="brand-mark" />
          <span>
            Local<span>Convert</span>
          </span>
        </a>

        <nav className="main-nav" aria-label="Primary navigation">
          <a href="#convert">Convert</a>
          <a href="#features">Features</a>
          <a href="#formats">Formats</a>
          <a href="#faq">FAQ</a>
        </nav>

        <div className="header-actions">
          <button
            className="icon-button"
            type="button"
            aria-label={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            aria-pressed={theme === 'dark'}
            title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} mode`}
            onClick={() => setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))}
          >
            <Icon name="sun" size={22} />
          </button>
          <a className="github-button" href={repositoryUrl} target="_blank" rel="noreferrer">
            <Icon name="github" size={20} />
            GitHub
          </a>
        </div>
      </header>

      <section className="hero-section" id="convert">
        <div className="hero-copy">
          <h1>
            Convert videos.
            <span>Privately. Locally. On-device.</span>
          </h1>
          <p>
            Your videos never leave your device. All conversions happen in your browser. 100% free,
            secure and private.
          </p>

          <div className="feature-row" id="features">
            {features.map((feature) => (
              <article className="feature-card" key={feature.title}>
                <Icon name={feature.icon} size={28} />
                <div>
                  <strong>{feature.title}</strong>
                  <span>{feature.copy}</span>
                </div>
              </article>
            ))}
          </div>
        </div>

        <label
          className={`drop-zone ${isDragging ? 'is-dragging' : ''}`}
          aria-label="Video upload area"
          onDragEnter={(event) => {
            event.preventDefault()
            setIsDragging(true)
          }}
          onDragOver={(event) => event.preventDefault()}
          onDragLeave={(event) => {
            event.preventDefault()
            setIsDragging(false)
          }}
          onDrop={(event) => {
            event.preventDefault()
            setIsDragging(false)
            handleFile(event.dataTransfer.files[0])
          }}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept="video/*,audio/*,.mkv,.avi,.mov,.webm,.mp4,.mp3"
            onChange={(event) => handleFile(event.target.files?.[0])}
          />
          <Icon name="upload" size={62} strokeWidth={1.8} />
          <h2>{selectedFile ? selectedFile.name : 'Drop your video here'}</h2>
          <p>{selectedFile ? 'Choose another file or start conversion below' : 'or click to browse'}</p>
          <span className="primary-button">
            <Icon name="folder" size={22} />
            Choose File
          </span>
          <span>Best with files under {formatBytes(maxBrowserInputBytes)} in MP4, WebM, MOV, MKV, AVI, MP3 and more</span>
        </label>
      </section>

      <section className={`conversion-panel ${selectedFile ? '' : 'is-empty'}`}>
        <div className="panel-title">Conversion</div>

        {selectedFile ? (
          <>
            <div className="file-row">
              <div className="file-preview" aria-hidden="true">
                {videoUrl ? <video src={videoUrl} muted preload="metadata" /> : null}
                {!videoUrl ? (
                  <>
                    <div className="mountain mountain-back" />
                    <div className="mountain mountain-front" />
                    <div className="lake" />
                  </>
                ) : null}
              </div>

              <div className="file-details">
                <h2>{selectedFile.name}</h2>
                <div className="metadata">
                  {metadataItems.map((item) => (
                    <span key={item.label}>
                      <Icon name={item.icon} size={16} />
                      {item.label}
                    </span>
                  ))}
                </div>
              </div>

              <button className="remove-button" type="button" onClick={removeFile} disabled={isBusy}>
                <Icon name="remove" size={18} />
                Remove
              </button>
            </div>

            <div className="settings-grid" id="formats">
              <label className="select-field">
                <span>Output Format</span>
                <select
                  value={outputFormat}
                  onChange={(event) => handleOutputFormat(event.target.value as OutputFormat)}
                  disabled={isBusy}
                >
                  {Object.entries(outputFormats).map(([value, option]) => (
                    <option key={value} value={value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </label>

              <label className="select-field">
                <span>Codec</span>
                <select
                  disabled
                  value={
                    outputFormat === 'mp3'
                      ? 'MP3 audio'
                      : outputFormat === 'webm'
                        ? 'VP8 + Opus'
                        : 'H.264 + AAC'
                  }
                >
                  <option>
                    {outputFormat === 'mp3'
                      ? 'MP3 audio'
                      : outputFormat === 'webm'
                        ? 'VP8 + Opus'
                        : 'H.264 + AAC'}
                  </option>
                </select>
              </label>

              <label className="select-field">
                <span>Resolution</span>
                <select disabled value="Original">
                  <option>Original</option>
                </select>
              </label>

              <label className="select-field">
                <span>Quality</span>
                <select
                  value={quality}
                  onChange={(event) => handleQuality(event.target.value as Quality)}
                  disabled={isBusy}
                >
                  {Object.entries(qualityLabels).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>

              <button className="advanced-button" type="button" disabled>
                <Icon name="advanced" size={20} />
                Advanced
              </button>
            </div>

            <div className="progress-row">
              <div className={`progress-copy ${status === 'error' ? 'is-error' : ''}`}>
                {status === 'loading'
                  ? 'Loading local FFmpeg engine'
                  : status === 'converting'
                    ? conversionLabel || `Converting to ${selectedOutput.label}`
                    : status === 'done'
                      ? 'Conversion complete'
                      : status === 'error'
                        ? error
                        : 'Ready to convert'}
              </div>
              <div className="progress-track" aria-label="Conversion progress">
                <span style={{ width: `${progress}%` }} />
              </div>
              <span className="progress-value">{progress}%</span>
              {downloadUrl ? (
                <a className="start-button download-button" href={downloadUrl} download={downloadName}>
                  <Icon name="download" size={23} />
                  Download
                </a>
              ) : (
                <button className="start-button" type="button" onClick={convertFile} disabled={!canConvert}>
                  <Icon name="play" size={23} />
                  {status === 'loading'
                    ? 'Loading...'
                    : status === 'converting'
                      ? 'Converting...'
                      : 'Start Conversion'}
                </button>
              )}
            </div>
          </>
        ) : (
          <div className="empty-panel">
            <Icon name="upload" size={36} />
            <h2>No file selected</h2>
            <p>Choose a video or audio file to configure a local conversion.</p>
          </div>
        )}
      </section>

      <section className="tool-grid" aria-label="Video tools">
        {actions.map((action) => (
          <button
            className="tool-card"
            key={action.title}
            type="button"
            onClick={() => handleToolAction(action.action)}
          >
            <Icon name={action.icon} size={32} />
            <div>
              <h2>{action.title}</h2>
              <p>{action.copy}</p>
            </div>
          </button>
        ))}
      </section>

      <footer id="faq">
        <Icon name="shield" size={18} />
        No files are uploaded. All processing happens locally in your browser.
      </footer>
    </main>
  )
}

export default App
