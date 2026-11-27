import { useCallback, useEffect, useRef, useState } from 'react'
import {
  ArrowLeft, Check, Crown, DownloadSimple, GearSix, Globe, Heart, House,
  MagnifyingGlass, MusicNote, Pause, Play, Playlist, SkipBack, SkipForward,
  Sparkle, SpeakerHigh, Trash, X,
} from '@phosphor-icons/react'
import { detectLang, useDict, type Lang } from './i18n'

type Song = { id: string; title: string; artist: string; album: string; albumId: string; duration: number }
type Album = { id: string; title: string; artist: string; year: number; gradient: string }
type Artist = { id: string; name: string; listeners: string; gradient: string; topSongId: string }
type PlaylistDef = { id: string; title: string; mood: string; gradient: string; songIds: string[] }

const ALBUMS: Album[] = [
  { id: 'steam', title: 'Steam & Static', artist: 'Juniper Vale', year: 2026, gradient: 'linear-gradient(135deg,#8FA98F,#4E6B52)' },
  { id: 'redmoon', title: 'Red Moon Freestyle', artist: 'Cassian Reed', year: 2025, gradient: 'linear-gradient(135deg,#E8622C,#7A2E12)' },
  { id: 'glasshouse', title: 'Glasshouse', artist: 'Mira Sol', year: 2026, gradient: 'linear-gradient(135deg,#B7C9A8,#6B8F71)' },
  { id: 'dunes', title: 'Night Dunes', artist: 'Sahara Bloom', year: 2025, gradient: 'linear-gradient(135deg,#D9A441,#5C4A2A)' },
  { id: 'papersun', title: 'Paper Sun', artist: 'Mira Sol', year: 2024, gradient: 'linear-gradient(135deg,#F2C94C,#E8622C)' },
  { id: 'velvet', title: 'Velvet Static', artist: 'Cassian Reed', year: 2026, gradient: 'linear-gradient(135deg,#7C6AA8,#3E3358)' },
]

const SONGS: Song[] = [
  { id: 's01', title: 'Milk Foam Clouds', artist: 'Juniper Vale', album: 'Steam & Static', albumId: 'steam', duration: 204 },
  { id: 's02', title: 'Steam & Static', artist: 'Juniper Vale', album: 'Steam & Static', albumId: 'steam', duration: 178 },
  { id: 's03', title: 'Low Tide Letters', artist: 'Juniper Vale', album: 'Steam & Static', albumId: 'steam', duration: 182 },
  { id: 's04', title: 'Red Moon Freestyle', artist: 'Cassian Reed', album: 'Red Moon Freestyle', albumId: 'redmoon', duration: 221 },
  { id: 's05', title: 'Glasshouse', artist: 'Mira Sol', album: 'Glasshouse', albumId: 'glasshouse', duration: 192 },
  { id: 's06', title: 'Neon Orchard', artist: 'Mira Sol', album: 'Glasshouse', albumId: 'glasshouse', duration: 176 },
  { id: 's07', title: 'Night Dunes', artist: 'Sahara Bloom', album: 'Night Dunes', albumId: 'dunes', duration: 245 },
  { id: 's08', title: 'Golden Hour Drive', artist: 'Sahara Bloom', album: 'Night Dunes', albumId: 'dunes', duration: 199 },
  { id: 's09', title: 'Paper Sun', artist: 'Mira Sol', album: 'Paper Sun', albumId: 'papersun', duration: 167 },
  { id: 's10', title: 'Ember Waltz', artist: 'Sahara Bloom', album: 'Paper Sun', albumId: 'papersun', duration: 207 },
  { id: 's11', title: 'Velvet Static', artist: 'Cassian Reed', album: 'Velvet Static', albumId: 'velvet', duration: 213 },
  { id: 's12', title: 'Slow Parade', artist: 'Cassian Reed', album: 'Velvet Static', albumId: 'velvet', duration: 252 },
]

const ARTISTS: Artist[] = [
  { id: 'a-juniper', name: 'Juniper Vale', listeners: '1.2M', gradient: 'linear-gradient(135deg,#8FA98F,#4E6B52)', topSongId: 's01' },
  { id: 'a-cassian', name: 'Cassian Reed', listeners: '860K', gradient: 'linear-gradient(135deg,#E8622C,#7A2E12)', topSongId: 's04' },
  { id: 'a-mira', name: 'Mira Sol', listeners: '2.4M', gradient: 'linear-gradient(135deg,#B7C9A8,#6B8F71)', topSongId: 's05' },
  { id: 'a-sahara', name: 'Sahara Bloom', listeners: '940K', gradient: 'linear-gradient(135deg,#D9A441,#5C4A2A)', topSongId: 's07' },
]

const PLAYLISTS: PlaylistDef[] = [
  { id: 'p-morning', title: 'Morning Steam', mood: 'Slow starts, warm light', gradient: 'linear-gradient(135deg,#8FA98F,#4E6B52)', songIds: ['s01', 's09', 's02', 's05'] },
  { id: 'p-night', title: 'Night Drive', mood: 'City lights and low volume', gradient: 'linear-gradient(135deg,#3E3358,#7C6AA8)', songIds: ['s07', 's11', 's12', 's04'] },
  { id: 'p-focus', title: 'Focus Fog', mood: 'Soft static for deep work', gradient: 'linear-gradient(135deg,#B7C9A8,#6B8F71)', songIds: ['s05', 's06', 's03', 's09'] },
  { id: 'p-golden', title: 'Golden Hour', mood: 'Sunset songs, windows down', gradient: 'linear-gradient(135deg,#F2C94C,#E8622C)', songIds: ['s08', 's10', 's01', 's07'] },
]

const STATE_KEY = 'lulo-state-v1'
const DEFAULT_SONG = 's01'

type Persisted = { liked: string[]; currentSongId: string; volume: number }

function loadState(): Persisted {
  try {
    const raw = localStorage.getItem(STATE_KEY)
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<Persisted>
      return {
        liked: Array.isArray(parsed.liked) ? parsed.liked.filter((x) => typeof x === 'string') : [],
        currentSongId: typeof parsed.currentSongId === 'string' && SONGS.some((s) => s.id === parsed.currentSongId) ? parsed.currentSongId : DEFAULT_SONG,
        volume: typeof parsed.volume === 'number' && parsed.volume >= 0 && parsed.volume <= 100 ? parsed.volume : 70,
      }
    }
  } catch { /* fall through to defaults */ }
  return { liked: [], currentSongId: DEFAULT_SONG, volume: 70 }
}

function fmt(sec: number): string {
  const m = Math.floor(sec / 60)
  const s = sec % 60
  return `${m}:${s.toString().padStart(2, '0')}`
}

function initials(name: string): string {
  return name.split(' ').map((w) => w[0]).join('').slice(0, 2).toUpperCase()
}

type View = 'home' | 'library' | 'playlists' | 'liked' | 'settings'
type LibTab = 'songs' | 'albums' | 'artists'

export default function App() {
  const [lang, setLang] = useState<Lang>(() => detectLang())
  const { t } = useDict(lang)
  const [persisted, setPersisted] = useState<Persisted>(() => loadState())
  const liked = persisted.liked
  const volume = persisted.volume
  const [currentSongId, setCurrentSongId] = useState<string>(persisted.currentSongId)
  const [isPlaying, setIsPlaying] = useState(false)
  const [elapsed, setElapsed] = useState(0)
  const [view, setView] = useState<View>('home')
  const [libTab, setLibTab] = useState<LibTab>('songs')
  const [selectedAlbum, setSelectedAlbum] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  const [showPlus, setShowPlus] = useState(false)
  const [clearedMsg, setClearedMsg] = useState(false)

  const current = SONGS.find((s) => s.id === currentSongId) ?? SONGS[0]
  const currentAlbum = ALBUMS.find((a) => a.id === current.albumId) ?? ALBUMS[0]
  const songRef = useRef(current)
  songRef.current = current

  useEffect(() => {
    try { localStorage.setItem(STATE_KEY, JSON.stringify({ liked, currentSongId, volume } satisfies Persisted)) } catch { /* storage unavailable */ }
  }, [liked, currentSongId, volume])

  useEffect(() => {
    try { localStorage.setItem('lulo-lang', lang) } catch { /* storage unavailable */ }
    document.documentElement.lang = lang
    document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr'
  }, [lang])

  const goNext = useCallback(() => {
    setCurrentSongId((prev) => {
      const i = SONGS.findIndex((s) => s.id === prev)
      return SONGS[(i + 1) % SONGS.length].id
    })
    setElapsed(0)
  }, [])

  const goPrev = useCallback(() => {
    setCurrentSongId((prev) => {
      const i = SONGS.findIndex((s) => s.id === prev)
      return SONGS[(i - 1 + SONGS.length) % SONGS.length].id
    })
    setElapsed(0)
  }, [])

  useEffect(() => {
    if (!isPlaying) return
    const id = window.setInterval(() => {
      const dur = songRef.current.duration
      setElapsed((prev) => {
        if (prev + 1 >= dur) {
          window.setTimeout(() => goNext(), 0)
          return 0
        }
        return prev + 1
      })
    }, 1000)
    return () => window.clearInterval(id)
  }, [isPlaying, goNext])

  function playSong(id: string) {
    setCurrentSongId(id)
    setElapsed(0)
    setIsPlaying(true)
  }

  function toggleLike(id: string) {
    setPersisted((p) => ({ ...p, liked: p.liked.includes(id) ? p.liked.filter((x) => x !== id) : [...p.liked, id] }))
  }

  function setVolume(v: number) {
    setPersisted((p) => ({ ...p, volume: v }))
  }

  function clearLikes() {
    setPersisted((p) => ({ ...p, liked: [] }))
    setClearedMsg(true)
    window.setTimeout(() => setClearedMsg(false), 2500)
  }

  const q = query.trim().toLowerCase()
  const matches = (s: Song) => !q || s.title.toLowerCase().includes(q) || s.artist.toLowerCase().includes(q) || s.album.toLowerCase().includes(q)
  const filteredSongs = SONGS.filter(matches)
  const filteredAlbums = ALBUMS.filter((a) => !q || a.title.toLowerCase().includes(q) || a.artist.toLowerCase().includes(q))
  const filteredArtists = ARTISTS.filter((a) => !q || a.name.toLowerCase().includes(q))
  const likedSongs = SONGS.filter((s) => liked.includes(s.id))

  function goView(v: View) {
    setView(v)
    setSelectedAlbum(null)
  }

  const navItems: { id: View; label: string; icon: typeof House }[] = [
    { id: 'home', label: t('nav.home'), icon: House },
    { id: 'library', label: t('nav.library'), icon: MusicNote },
    { id: 'playlists', label: t('nav.playlists'), icon: Playlist },
    { id: 'liked', label: t('nav.liked'), icon: Heart },
    { id: 'settings', label: t('nav.settings'), icon: GearSix },
  ]

  function songRow(s: Song, index: number) {
    const album = ALBUMS.find((a) => a.id === s.albumId)
    const isCurrent = s.id === current.id
    const isLiked = liked.includes(s.id)
    return (
      <button
        key={s.id}
        onClick={() => playSong(s.id)}
        className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-start transition hover:bg-white/70 ${isCurrent ? 'bg-white shadow-sm ring-1 ring-[#8FA98F]/40' : ''}`}
      >
        <span className="w-6 shrink-0 text-center text-sm font-semibold text-[#6B8F71]">{index + 1}</span>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-white" style={{ background: album?.gradient ?? '#8FA98F' }}>
          {isCurrent && isPlaying ? <Pause size={18} weight="fill" /> : <MusicNote size={18} />}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-bold text-[#2F3B2F]">{s.title}</span>
          <span className="block truncate text-xs text-[#6B7280]">{s.artist} · {s.album}</span>
        </span>
        <span className="hidden text-xs text-[#6B7280] sm:block">{fmt(s.duration)}</span>
        <span
          role="button"
          tabIndex={0}
          aria-label={isLiked ? 'Unlike' : 'Like'}
          onClick={(e) => { e.stopPropagation(); toggleLike(s.id) }}
          onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); e.stopPropagation(); toggleLike(s.id) } }}
          className="rounded-full p-1.5 transition hover:bg-[#F7F3EA]"
        >
          <Heart size={18} weight={isLiked ? 'fill' : 'regular'} className={isLiked ? 'text-[#E8622C]' : 'text-[#9CA3AF]'} />
        </span>
      </button>
    )
  }

  function albumCard(a: Album) {
    const count = SONGS.filter((s) => s.albumId === a.id).length
    return (
      <button key={a.id} onClick={() => { setSelectedAlbum(a.id); setView('library'); setLibTab('albums') }} className="group overflow-hidden rounded-2xl bg-white text-start shadow-sm ring-1 ring-black/5 transition hover:shadow-md">
        <span className="flex h-36 flex-col justify-end p-4 text-white" style={{ background: a.gradient }}>
          <span className="text-lg font-extrabold leading-tight drop-shadow-sm">{a.title}</span>
          <span className="text-xs opacity-90">{a.artist}</span>
        </span>
        <span className="flex items-center justify-between px-4 py-3">
          <span className="text-xs font-semibold text-[#6B7280]">{a.year} · {count} {t('albums.songs')}</span>
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#E8622C] text-white opacity-0 transition group-hover:opacity-100">
            <Play size={14} weight="fill" />
          </span>
        </span>
      </button>
    )
  }

  return (
    <div className="flex h-screen flex-col bg-[#F7F3EA] text-[#2F3B2F]">
      <div className="flex min-h-0 flex-1">
        {/* Sidebar */}
        <aside className="flex w-56 shrink-0 flex-col gap-6 bg-[#6B8F71] p-5 text-[#F7F3EA] md:w-64">
          <div className="flex items-center gap-2.5">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-[#E8622C] text-white">
              <MusicNote size={22} weight="fill" />
            </span>
            <span>
              <span className="block text-xl font-extrabold leading-none">{t('app.name')}</span>
              <span className="mt-1 block text-[11px] opacity-80">{t('app.tagline')}</span>
            </span>
          </div>
          <nav className="flex flex-col gap-1">
            {navItems.map((item) => {
              const Icon = item.icon
              const active = view === item.id
              return (
                <button
                  key={item.id}
                  onClick={() => goView(item.id)}
                  className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${active ? 'bg-white/20 text-white' : 'text-[#F7F3EA]/80 hover:bg-white/10 hover:text-white'}`}
                >
                  <Icon size={19} weight={active ? 'fill' : 'regular'} />
                  {item.label}
                  {item.id === 'liked' && liked.length > 0 && (
                    <span className="ms-auto rounded-full bg-[#E8622C] px-2 py-0.5 text-[11px] font-bold text-white">{liked.length}</span>
                  )}
                </button>
              )
            })}
          </nav>
          {/* Go Plus card */}
          <div className="mt-auto rounded-2xl bg-[#F7F3EA] p-4 text-[#2F3B2F]">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8622C] px-2.5 py-1 text-[11px] font-bold text-white">
              <Crown size={13} weight="fill" /> {t('plus.badge')}
            </span>
            <p className="mt-2.5 text-sm font-bold">{t('plus.title')}</p>
            <p className="mt-0.5 text-xs leading-relaxed text-[#6B7280]">{t('plus.subtitle')}</p>
            <button onClick={() => setShowPlus(true)} className="mt-3 w-full rounded-xl bg-[#2F3B2F] px-3 py-2 text-sm font-bold text-white transition hover:bg-[#1F2A1F]">
              {t('plus.cta')}
            </button>
          </div>
        </aside>

        {/* Main */}
        <main className="min-w-0 flex-1 overflow-y-auto">
          <header className="sticky top-0 z-10 flex flex-wrap items-center gap-3 border-b border-black/5 bg-[#F7F3EA]/90 px-6 py-4 backdrop-blur">
            <div className="flex min-w-52 flex-1 items-center gap-2 rounded-full bg-white px-4 py-2.5 shadow-sm ring-1 ring-black/5">
              <MagnifyingGlass size={18} className="shrink-0 text-[#6B8F71]" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t('header.searchPlaceholder')}
                aria-label={t('common.search')}
                className="w-full bg-transparent text-sm outline-none placeholder:text-[#9CA3AF]"
              />
              {query && (
                <button onClick={() => setQuery('')} aria-label={t('common.close')} className="rounded-full p-0.5 text-[#9CA3AF] hover:text-[#2F3B2F]">
                  <X size={16} />
                </button>
              )}
            </div>
            <span className="rounded-full bg-[#8FA98F]/20 px-3 py-1.5 text-xs font-bold text-[#4E6B52]">{t('app.demo')}</span>
            <button
              onClick={() => setLang(lang === 'en' ? 'ar' : 'en')}
              className="flex items-center gap-1.5 rounded-full bg-white px-3 py-2 text-xs font-bold shadow-sm ring-1 ring-black/5 transition hover:bg-white/70"
            >
              <Globe size={16} className="text-[#6B8F71]" />
              {lang === 'en' ? 'العربية' : 'English'}
            </button>
          </header>

          <div className="mx-auto max-w-5xl px-6 py-6">
            {view === 'home' && (
              <section>
                <h1 className="text-2xl font-extrabold">{t('home.title')}</h1>
                <p className="mt-1 text-sm text-[#6B7280]">{t('home.subtitle')}</p>
                <div className="mt-5 overflow-hidden rounded-3xl p-6 text-white shadow-sm" style={{ background: 'linear-gradient(135deg,#6B8F71,#4E6B52 55%,#E8622C 130%)' }}>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-white/20 px-3 py-1 text-xs font-bold"><Sparkle size={13} weight="fill" /> {t('home.featured')}</span>
                  <h2 className="mt-3 text-2xl font-extrabold">Milk Foam Clouds</h2>
                  <p className="mt-1 max-w-md text-sm leading-relaxed text-white/85">{t('home.featuredNote')}</p>
                  <button onClick={() => playSong('s01')} className="mt-4 inline-flex items-center gap-2 rounded-full bg-[#E8622C] px-5 py-2.5 text-sm font-bold text-white transition hover:bg-[#D14E1E]">
                    <Play size={16} weight="fill" /> {t('common.play')}
                  </button>
                </div>
                <h2 className="mt-8 text-lg font-extrabold">{t('home.topSongs')}</h2>
                <div className="mt-3 flex flex-col gap-1 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
                  {(q ? filteredSongs : SONGS.slice(0, 5)).map((s, i) => songRow(s, i))}
                  {(q ? filteredSongs : SONGS.slice(0, 5)).length === 0 && (
                    <p className="px-3 py-6 text-center text-sm text-[#6B7280]">{t('songs.empty')} — {t('songs.emptyHint')}</p>
                  )}
                </div>
                <h2 className="mt-8 text-lg font-extrabold">{t('home.albumsTitle')}</h2>
                <div className="mt-3 grid grid-cols-2 gap-4 lg:grid-cols-3">
                  {(q ? filteredAlbums : ALBUMS.slice(0, 3)).map(albumCard)}
                </div>
              </section>
            )}

            {view === 'library' && (
              <section>
                <h1 className="text-2xl font-extrabold">{t('library.title')}</h1>
                <p className="mt-1 text-sm text-[#6B7280]">{t('library.subtitle')}</p>
                <div className="mt-5 flex gap-2">
                  {(['songs', 'albums', 'artists'] as LibTab[]).map((tab) => (
                    <button
                      key={tab}
                      onClick={() => { setLibTab(tab); setSelectedAlbum(null) }}
                      className={`rounded-full px-4 py-2 text-sm font-bold transition ${libTab === tab ? 'bg-[#2F3B2F] text-white' : 'bg-white text-[#2F3B2F] ring-1 ring-black/5 hover:bg-white/70'}`}
                    >
                      {t(`tabs.${tab}`)}
                    </button>
                  ))}
                </div>

                {libTab === 'songs' && (
                  <div className="mt-4 flex flex-col gap-1 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
                    {filteredSongs.map((s, i) => songRow(s, i))}
                    {filteredSongs.length === 0 && <p className="px-3 py-6 text-center text-sm text-[#6B7280]">{t('songs.empty')} — {t('songs.emptyHint')}</p>}
                  </div>
                )}

                {libTab === 'albums' && !selectedAlbum && (
                  <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-3">
                    {filteredAlbums.map(albumCard)}
                    {filteredAlbums.length === 0 && <p className="col-span-full py-6 text-center text-sm text-[#6B7280]">{t('songs.empty')} — {t('songs.emptyHint')}</p>}
                  </div>
                )}

                {libTab === 'albums' && selectedAlbum && (() => {
                  const album = ALBUMS.find((a) => a.id === selectedAlbum)!
                  const tracks = SONGS.filter((s) => s.albumId === album.id)
                  return (
                    <div className="mt-4">
                      <button onClick={() => setSelectedAlbum(null)} className="inline-flex items-center gap-1.5 text-sm font-bold text-[#6B8F71] hover:text-[#4E6B52]">
                        <ArrowLeft size={16} /> {t('albums.back')}
                      </button>
                      <div className="mt-3 flex items-end gap-4 rounded-2xl p-5 text-white" style={{ background: album.gradient }}>
                        <div>
                          <p className="text-xs font-bold uppercase tracking-wider opacity-80">{t('albums.title')}</p>
                          <h2 className="mt-1 text-2xl font-extrabold">{album.title}</h2>
                          <p className="mt-1 text-sm opacity-90">{album.artist} · {album.year} · {tracks.length} {t('albums.songs')}</p>
                        </div>
                      </div>
                      <div className="mt-3 flex flex-col gap-1 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
                        {tracks.map((s, i) => songRow(s, i))}
                      </div>
                    </div>
                  )
                })()}

                {libTab === 'artists' && (
                  <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
                    {filteredArtists.map((a) => (
                      <div key={a.id} className="rounded-2xl bg-white p-4 text-center shadow-sm ring-1 ring-black/5">
                        <span className="mx-auto flex h-20 w-20 items-center justify-center rounded-full text-xl font-extrabold text-white" style={{ background: a.gradient }}>
                          {initials(a.name)}
                        </span>
                        <p className="mt-3 text-sm font-extrabold">{a.name}</p>
                        <p className="mt-0.5 text-xs text-[#6B7280]">{a.listeners} {t('artists.listeners')}</p>
                        <button onClick={() => playSong(a.topSongId)} className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-full bg-[#E8622C] px-3 py-2 text-xs font-bold text-white transition hover:bg-[#D14E1E]">
                          <Play size={13} weight="fill" /> {t('artists.play')}
                        </button>
                      </div>
                    ))}
                    {filteredArtists.length === 0 && <p className="col-span-full py-6 text-center text-sm text-[#6B7280]">{t('songs.empty')} — {t('songs.emptyHint')}</p>}
                  </div>
                )}
              </section>
            )}

            {view === 'playlists' && (
              <section>
                <h1 className="text-2xl font-extrabold">{t('playlists.title')}</h1>
                <p className="mt-1 text-sm text-[#6B7280]">{t('playlists.subtitle')}</p>
                <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {PLAYLISTS.map((p) => (
                    <div key={p.id} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-black/5">
                      <button onClick={() => playSong(p.songIds[0])} className="flex h-32 w-full flex-col justify-end p-4 text-start text-white" style={{ background: p.gradient }}>
                        <span className="text-lg font-extrabold">{p.title}</span>
                        <span className="text-xs opacity-90">{p.mood}</span>
                      </button>
                      <div className="flex items-center justify-between px-4 py-3">
                        <span className="text-xs font-semibold text-[#6B7280]">{p.songIds.length} {t('playlists.songs')}</span>
                        <button onClick={() => playSong(p.songIds[0])} className="inline-flex items-center gap-1.5 rounded-full bg-[#2F3B2F] px-3.5 py-2 text-xs font-bold text-white transition hover:bg-[#1F2A1F]">
                          <Play size={13} weight="fill" /> {t('playlists.play')}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )}

            {view === 'liked' && (
              <section>
                <h1 className="text-2xl font-extrabold">{t('liked.title')}</h1>
                <p className="mt-1 text-sm text-[#6B7280]">{t('liked.subtitle')} · {likedSongs.length} {t('liked.count')}</p>
                {likedSongs.length > 0 ? (
                  <div className="mt-4 flex flex-col gap-1 rounded-2xl bg-white/60 p-2 ring-1 ring-black/5">
                    {likedSongs.map((s, i) => songRow(s, i))}
                  </div>
                ) : (
                  <div className="mt-4 rounded-2xl bg-white/60 p-8 text-center ring-1 ring-black/5">
                    <Heart size={32} className="mx-auto text-[#E8622C]" />
                    <p className="mt-3 font-bold">{t('liked.empty')}</p>
                    <p className="mt-1 text-sm text-[#6B7280]">{t('liked.emptyHint')}</p>
                    <button onClick={() => goView('library')} className="mt-4 rounded-full bg-[#2F3B2F] px-5 py-2.5 text-sm font-bold text-white">
                      {t('library.title')}
                    </button>
                  </div>
                )}
              </section>
            )}

            {view === 'settings' && (
              <section>
                <h1 className="text-2xl font-extrabold">{t('settings.title')}</h1>
                <div className="mt-5 flex flex-col gap-4">
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="font-bold">{t('settings.language')}</p>
                    <p className="mt-0.5 text-sm text-[#6B7280]">{t('settings.languageNote')}</p>
                    <div className="mt-3 flex gap-2">
                      <button onClick={() => setLang('en')} className={`rounded-full px-4 py-2 text-sm font-bold transition ${lang === 'en' ? 'bg-[#2F3B2F] text-white' : 'bg-[#F7F3EA] ring-1 ring-black/5'}`}>English {lang === 'en' && <Check size={14} className="inline" />}</button>
                      <button onClick={() => setLang('ar')} className={`rounded-full px-4 py-2 text-sm font-bold transition ${lang === 'ar' ? 'bg-[#2F3B2F] text-white' : 'bg-[#F7F3EA] ring-1 ring-black/5'}`}>العربية {lang === 'ar' && <Check size={14} className="inline" />}</button>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="font-bold">{t('settings.volume')}</p>
                    <div className="mt-3 flex items-center gap-3">
                      <SpeakerHigh size={20} className="text-[#6B8F71]" />
                      <input type="range" min={0} max={100} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label={t('settings.volume')} className="w-full accent-[#E8622C]" />
                      <span className="w-10 text-sm font-bold">{volume}%</span>
                    </div>
                  </div>
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="font-bold">{t('settings.storage')}</p>
                    <p className="mt-0.5 text-sm text-[#6B7280]">{t('settings.storageNote')}</p>
                    <button onClick={clearLikes} className="mt-3 inline-flex items-center gap-2 rounded-full bg-[#F7F3EA] px-4 py-2 text-sm font-bold text-[#B3261E] ring-1 ring-black/5 transition hover:bg-[#FDECEA]">
                      <Trash size={15} /> {t('settings.clearLikes')}
                    </button>
                    {clearedMsg && <p className="mt-2 text-sm font-semibold text-[#4E6B52]">{t('settings.cleared')}</p>}
                  </div>
                  <div className="rounded-2xl bg-white p-5 shadow-sm ring-1 ring-black/5">
                    <p className="font-bold">{t('settings.about')}</p>
                    <p className="mt-0.5 text-sm leading-relaxed text-[#6B7280]">{t('settings.aboutText')}</p>
                  </div>
                </div>
              </section>
            )}
          </div>
        </main>
      </div>

      {/* Bottom player */}
      <footer className="flex shrink-0 items-center gap-4 border-t border-black/10 bg-white px-4 py-3 shadow-[0_-4px_16px_rgba(0,0,0,0.05)]">
        <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white" style={{ background: currentAlbum.gradient }}>
          <MusicNote size={20} />
        </span>
        <div className="w-40 min-w-0 shrink-0">
          <p className="truncate text-sm font-extrabold">{current.title}</p>
          <p className="truncate text-xs text-[#6B7280]">{current.artist} · {current.album}</p>
        </div>
        <button onClick={() => toggleLike(current.id)} aria-label="Like current song" className="shrink-0 rounded-full p-2 transition hover:bg-[#F7F3EA]">
          <Heart size={19} weight={liked.includes(current.id) ? 'fill' : 'regular'} className={liked.includes(current.id) ? 'text-[#E8622C]' : 'text-[#9CA3AF]'} />
        </button>
        <div className="flex min-w-0 flex-1 flex-col items-center gap-1">
          <div className="flex items-center gap-2">
            <button onClick={goPrev} aria-label={t('common.previous')} className="rounded-full p-2 text-[#2F3B2F] transition hover:bg-[#F7F3EA]">
              <SkipBack size={20} weight="fill" />
            </button>
            <button onClick={() => setIsPlaying((p) => !p)} aria-label={isPlaying ? t('common.pause') : t('common.play')} className="flex h-11 w-11 items-center justify-center rounded-full bg-[#E8622C] text-white transition hover:bg-[#D14E1E]">
              {isPlaying ? <Pause size={20} weight="fill" /> : <Play size={20} weight="fill" />}
            </button>
            <button onClick={goNext} aria-label={t('common.next')} className="rounded-full p-2 text-[#2F3B2F] transition hover:bg-[#F7F3EA]">
              <SkipForward size={20} weight="fill" />
            </button>
          </div>
          <div className="flex w-full max-w-xl items-center gap-2">
            <span className="w-9 text-right text-[11px] font-semibold tabular-nums text-[#6B7280]">{fmt(elapsed)}</span>
            <button
              aria-label="Seek"
              onClick={(e) => {
                const rect = e.currentTarget.getBoundingClientRect()
                const ratio = Math.min(1, Math.max(0, (e.clientX - rect.left) / rect.width))
                setElapsed(Math.floor(ratio * current.duration))
              }}
              className="group relative h-2 flex-1 cursor-pointer rounded-full bg-[#E5E0D3]"
            >
              <span className="absolute inset-y-0 start-0 rounded-full bg-[#6B8F71] transition-[width]" style={{ width: `${(elapsed / current.duration) * 100}%` }} />
            </button>
            <span className="w-9 text-[11px] font-semibold tabular-nums text-[#6B7280]">{fmt(current.duration)}</span>
          </div>
        </div>
        <div className="hidden w-44 shrink-0 items-center gap-2 md:flex">
          <SpeakerHigh size={19} className="shrink-0 text-[#6B8F71]" />
          <input type="range" min={0} max={100} value={volume} onChange={(e) => setVolume(Number(e.target.value))} aria-label={t('player.volume')} className="w-full accent-[#E8622C]" />
          <span className="w-9 text-xs font-bold tabular-nums">{volume}%</span>
        </div>
        <span className="hidden shrink-0 text-[11px] font-semibold text-[#9CA3AF] lg:block">{t('player.nowPlaying')}</span>
      </footer>

      {/* Go Plus modal */}
      {showPlus && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setShowPlus(false)}>
          <div className="w-full max-w-md rounded-3xl bg-white p-6 shadow-xl" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E8622C] px-3 py-1 text-xs font-bold text-white">
                <Crown size={13} weight="fill" /> {t('plus.badge')}
              </span>
              <button onClick={() => setShowPlus(false)} aria-label={t('common.close')} className="rounded-full p-1.5 text-[#9CA3AF] hover:bg-[#F7F3EA] hover:text-[#2F3B2F]">
                <X size={18} />
              </button>
            </div>
            <h2 className="mt-3 text-xl font-extrabold">{t('plus.title')}</h2>
            <p className="mt-1 text-sm text-[#6B7280]">{t('plus.subtitle')}</p>
            <ul className="mt-4 flex flex-col gap-3">
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8FA98F]/20 text-[#4E6B52]"><Sparkle size={17} /></span>
                <span><span className="block text-sm font-bold">{t('plus.adFree')}</span><span className="block text-xs text-[#6B7280]">{t('plus.adFreeDesc')}</span></span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8FA98F]/20 text-[#4E6B52]"><DownloadSimple size={17} /></span>
                <span><span className="block text-sm font-bold">{t('plus.offline')}</span><span className="block text-xs text-[#6B7280]">{t('plus.offlineDesc')}</span></span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[#8FA98F]/20 text-[#4E6B52]"><SpeakerHigh size={17} /></span>
                <span><span className="block text-sm font-bold">{t('plus.quality')}</span><span className="block text-xs text-[#6B7280]">{t('plus.qualityDesc')}</span></span>
              </li>
            </ul>
            <p className="mt-5 rounded-xl bg-[#F7F3EA] px-3 py-2.5 text-xs font-semibold leading-relaxed text-[#6B7280]">{t('plus.demoNote')}</p>
            <button onClick={() => setShowPlus(false)} className="mt-4 w-full rounded-xl bg-[#2F3B2F] px-3 py-2.5 text-sm font-bold text-white transition hover:bg-[#1F2A1F]">
              {t('plus.close')}
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
