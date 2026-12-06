import { FileText, Play, Video } from 'lucide-react'
import { getYoutubeEmbedUrl } from '@/lib/youtube'
import type { Lesson } from '@/types/lesson'

export default function AulaPlayer({ lesson }: { lesson: Lesson }) {
  const videoEmbedUrl = lesson.type === 'VIDEO' ? getYoutubeEmbedUrl(lesson.content) : null

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-md bg-[#0d2a42]" aria-label={`Player da aula ${lesson.title}`}>
      {lesson.type === 'VIDEO' && videoEmbedUrl ? (
        <iframe className="block size-full border-0" src={videoEmbedUrl} title={`Vídeo: ${lesson.title}`} loading="lazy" allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share" referrerPolicy="strict-origin-when-cross-origin" allowFullScreen />
      ) : lesson.type === 'VIDEO' ? (
        <div className="flex h-full flex-col items-center justify-center gap-2 px-5 text-center text-xs text-chart-3">
          <Video aria-hidden="true" className="size-[34px]" />
          <span>Esta aula ainda não tem uma URL válida do YouTube cadastrada.</span>
        </div>
      ) : lesson.type === 'QUIZ' ? (
        <div className="flex h-full flex-col items-center justify-center gap-2.5 text-xs text-chart-3"><Play aria-hidden="true" className="size-[34px]" /><span>Quiz da aula</span></div>
      ) : (
        <div className="h-full overflow-y-auto bg-white p-5 text-sm leading-relaxed text-foreground"><FileText aria-hidden="true" className="mb-3 size-6 text-primary" /><p className="whitespace-pre-wrap">{lesson.content}</p></div>
      )}
    </div>
  )
}
