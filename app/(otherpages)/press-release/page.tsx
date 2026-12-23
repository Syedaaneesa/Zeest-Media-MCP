import { Suspense } from 'react'
import PressReleaseClient from './PressReleaseClient'
import Loader from '@/components/globals/Loader'

const page = () => {
  return (
    <Suspense fallback={<Loader />}>
      <PressReleaseClient />
    </Suspense>
  )
}

export default page