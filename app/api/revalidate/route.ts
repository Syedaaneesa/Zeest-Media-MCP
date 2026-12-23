import { revalidateTag, revalidatePath } from 'next/cache'
import { NextRequest } from 'next/server'

export async function POST(req: NextRequest) {
  const secret = req.nextUrl.searchParams.get('secret')

  if (secret !== process.env.REVALIDATE_SECRET) {
    return Response.json({ error: 'Invalid secret' }, { status: 401 })
  }

  try {
    await revalidateTag('press-releases', {} as any)
    await revalidateTag('blog-posts', {} as any)        // if you added tag in blog cache too
    await revalidatePath('/sitemap.xml')     // or just '/'

    return Response.json({ revalidated: true, now: new Date().toISOString() })
  } catch (err) {
    return Response.json({ error: 'Revalidation failed' }, { status: 500 })
  }
}