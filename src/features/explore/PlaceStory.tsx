import { useEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowUpRight, ChevronDown, Headphones, Pause } from 'lucide-react'
import { GuidePlayer } from '@/features/guide/Guide'
import { getSources, getStories } from '@/shared/lib/catalog'

type Story = ReturnType<typeof getStories>[number]

function Narration({ story, en }: { story: Story; en:boolean }) {
  const player = useRef<HTMLAudioElement>(null)
  const [state, setState] = useState<'idle' | 'playing' | 'paused' | 'failed'>('idle')
  if (!story.audio?.approvedAt) return null
  const { transcript, transcriptEn, author } = story.audio
  async function toggle() {
    if (!player.current) return
    if (state === 'playing') player.current.pause()
    else {
      try { await player.current.play() }
      catch { setState('failed') }
    }
  }
  return <div className="xp-narration">
    <h3>{en ? 'Hear from a local' : 'Nghe người địa phương kể'}</h3>
    <audio ref={player} src={story.audio.src} preload="none" onPlay={() => setState('playing')}
      onPause={() => setState('paused')} onEnded={() => setState('idle')} onError={() => setState('failed')} />
    {state === 'failed' ? <p role="status">{en ? 'Audio unavailable. Read the text below.' : 'Âm thanh chưa tải được. Bạn có thể đọc câu chuyện bên dưới.'}</p>
      : <button className="xp-outline" onClick={toggle}>{state === 'playing' ? <Pause size={16} /> : <Headphones size={16} />}
        {en ? (state === 'playing' ? 'Pause' : state === 'paused' ? 'Resume' : 'Listen')
          : (state === 'playing' ? 'Tạm dừng' : state === 'paused' ? 'Tiếp tục' : 'Nghe')}</button>}
    <small>{author} · {story.audio.license}</small>
    {transcript && <blockquote lang={en && transcriptEn ? 'en' : 'vi'}>{en && transcriptEn || transcript}</blockquote>}
  </div>
}

export default function PlaceStory({ stories, reveal, storyId, preserveScroll, en=false, children }: {
  stories: Story[]; reveal: boolean; storyId?: string; preserveScroll?: boolean; en?: boolean; children?: ReactNode
}) {
  const heading = useRef<HTMLHeadingElement>(null)
  const selected = useRef<HTMLDetailsElement>(null)
  const selectedId = storyId || stories[0]?.id
  useEffect(() => {
    if (!reveal || !selected.current) return
    selected.current.open = true
    if (preserveScroll) return
    const target = storyId ? selected.current.querySelector('summary') : heading.current
    target?.focus({ preventScroll: true })
    target?.scrollIntoView?.({ block:'start' })
  }, [reveal, selectedId, storyId, preserveScroll])
  if (!stories.length) return null
  return <section className="xp-stories">
    <h2 id="cau-chuyen" ref={heading} tabIndex={-1}>{en ? 'What to look for' : 'Nhìn từ đây'}</h2>
    {!stories.some(s=>s.audio?.approvedAt) && <GuidePlayer storyId={stories[0].id}/>}
    {children}
    {en && <p className="xp-fine">Full stories in Vietnamese</p>}
    {stories.map(story => <details key={story.id} ref={story.id === selectedId ? selected : undefined} className="xp-story">
      <summary lang={en && story.english ? 'en' : 'vi'} id={'chuyen-' + story.id}>
        <span className="xp-story-label">
          <strong>{en && story.english ? story.english.title : story.title}</strong>
          <span className="xp-prompt">{en && story.english ? story.english.summary : story.prompt}</span>
        </span>
        <ChevronDown size={20} />
      </summary>
      <div className="xp-story-body">
        <Narration story={story} en={en} />
        <div className="xp-story-prose" lang="vi">{story.body.split(/\n\s*\n/).map((paragraph, index) => <p key={index}>{paragraph}</p>)}</div>
        <div className="xp-story-sources"><strong>{en ? 'Sources' : 'Nguồn tư liệu'}
          {story.approvedAt && ' · ' + (en ? 'Approved ' : 'Duyệt ngày ') + new Date(story.approvedAt).toLocaleDateString(en ? 'en-GB' : 'vi-VN',{ timeZone:'Asia/Ho_Chi_Minh' })}</strong>
          {getSources(story.sourceIds).map(s => <a key={s.id} href={s.url} target="_blank" rel="noreferrer">
            {s.publisher} · {s.title}<ArrowUpRight size={14} />
          </a>)}
        </div>
      </div>
    </details>)}
  </section>
}
