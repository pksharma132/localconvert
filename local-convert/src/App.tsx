import type { ReactElement } from 'react'
import './App.css'

type IconName =
  | 'advanced'
  | 'audio'
  | 'chevron'
  | 'clock'
  | 'compress'
  | 'crop'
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

const features = [
  { icon: 'shield', title: 'No Uploads', copy: 'Your files stay local' },
  { icon: 'folder', title: '100% Private', copy: 'No tracking, ever' },
  { icon: 'spark', title: 'Blazing Fast', copy: 'Powered by FFmpeg.wasm' },
] satisfies Array<{ icon: IconName; title: string; copy: string }>

const actions = [
  { icon: 'audio', title: 'Convert to MP3', copy: 'Extract audio' },
  { icon: 'compress', title: 'Compress Video', copy: 'Reduce file size' },
  { icon: 'crop', title: 'Trim Video', copy: 'Cut to length' },
  { icon: 'resize', title: 'Resize Video', copy: 'Change resolution' },
  { icon: 'image', title: 'Extract Frames', copy: 'Get video thumbnails' },
  { icon: 'info', title: 'Video Info', copy: 'View metadata' },
] satisfies Array<{ icon: IconName; title: string; copy: string }>

const metadata = [
  { icon: 'file', label: '45.2 MB' },
  { icon: 'clock', label: '00:02:31' },
  { icon: 'resize', label: '1920x1080' },
] satisfies Array<{ icon: IconName; label: string }>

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

function SelectField({ label, icon, value }: { label: string; icon?: IconName; value: string }) {
  return (
    <label className="select-field">
      <span>{label}</span>
      <button type="button">
        <span className="select-value">
          {icon ? <Icon name={icon} size={20} /> : null}
          {value}
        </span>
        <Icon name="chevron" size={18} />
      </button>
    </label>
  )
}

function App() {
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
          <button className="icon-button" type="button" aria-label="Toggle theme">
            <Icon name="sun" size={22} />
          </button>
          <a className="github-button" href="https://github.com" target="_blank" rel="noreferrer">
            <Icon name="github" size={20} />
            GitHub
          </a>
        </div>
      </header>

      <section className="hero-section" id="convert">
        <div className="hero-copy">
          <h1>
            Convert videos.
            <span>Privately. Locally. Instantly.</span>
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

        <section className="drop-zone" aria-label="Video upload area">
          <Icon name="upload" size={62} strokeWidth={1.8} />
          <h2>Drop your video here</h2>
          <p>or click to browse</p>
          <button className="primary-button" type="button">
            <Icon name="folder" size={22} />
            Choose File
          </button>
          <span>Supports: MP4, WebM, MOV, MKV, AVI, MP3 and more</span>
        </section>
      </section>

      <section className="conversion-panel">
        <div className="panel-title">Conversion</div>

        <div className="file-row">
          <div className="file-preview" aria-hidden="true">
            <div className="mountain mountain-back" />
            <div className="mountain mountain-front" />
            <div className="lake" />
          </div>

          <div className="file-details">
            <h2>sample-video.mp4</h2>
            <div className="metadata">
              {metadata.map((item) => (
                <span key={item.label}>
                  <Icon name={item.icon} size={16} />
                  {item.label}
                </span>
              ))}
            </div>
          </div>

          <button className="remove-button" type="button">
            <Icon name="remove" size={18} />
            Remove
          </button>
        </div>

        <div className="settings-grid" id="formats">
          <SelectField label="Output Format" icon="file" value="MP4 (Video)" />
          <SelectField label="Video Codec" value="H.264 (Default)" />
          <SelectField label="Resolution" value="Original" />
          <SelectField label="Quality" value="High (Recommended)" />
          <button className="advanced-button" type="button">
            <Icon name="advanced" size={20} />
            Advanced
          </button>
        </div>

        <div className="progress-row">
          <div className="progress-copy">Ready to convert</div>
          <div className="progress-track">
            <span />
          </div>
          <span className="progress-value">0%</span>
          <button className="start-button" type="button">
            <Icon name="play" size={23} />
            Start Conversion
          </button>
        </div>
      </section>

      <section className="tool-grid" aria-label="Video tools">
        {actions.map((action) => (
          <article className="tool-card" key={action.title}>
            <Icon name={action.icon} size={32} />
            <div>
              <h2>{action.title}</h2>
              <p>{action.copy}</p>
            </div>
          </article>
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
