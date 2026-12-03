const YOUTUBE_VIDEO_ID = /^[A-Za-z0-9_-]{11}$/

export function getYoutubeVideoId(value: string): string | null {
  try {
    const url = new URL(value.trim())
    if (url.protocol !== 'https:') return null

    const host = url.hostname.toLowerCase().replace(/^www\./, '').replace(/^m\./, '')
    let videoId: string | null = null

    if (host === 'youtu.be') {
      videoId = url.pathname.split('/').filter(Boolean)[0] ?? null
    } else if (host === 'youtube.com' || host === 'youtube-nocookie.com') {
      if (url.pathname === '/watch') {
        videoId = url.searchParams.get('v')
      } else {
        videoId = url.pathname.match(/^\/(?:embed|shorts|live)\/([^/?]+)/)?.[1] ?? null
      }
    }

    return videoId && YOUTUBE_VIDEO_ID.test(videoId) ? videoId : null
  } catch {
    return null
  }
}

export function getYoutubeEmbedUrl(value: string): string | null {
  const videoId = getYoutubeVideoId(value)
  return videoId ? `https://www.youtube.com/embed/${videoId}?controls=1&rel=0` : null
}
