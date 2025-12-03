import { VideoRoom } from "@/components/video-room"
import { Suspense } from "react"
import { Skeleton } from "@/components/ui/skeleton"

interface RoomPageProps {
  params: Promise<{ roomId: string }>
}

export default async function RoomPage({ params }: RoomPageProps) {
  const { roomId } = await params

  return (
    <div className="min-h-screen bg-background">
      <Suspense fallback={<RoomSkeleton />}>
        <VideoRoom roomId={roomId} />
      </Suspense>
    </div>
  )
}

function RoomSkeleton() {
  return (
    <div className="min-h-screen p-4">
      <div className="max-w-6xl mx-auto">
        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <Skeleton className="aspect-video w-full rounded-lg" />
          </div>
          <div className="space-y-4">
            <Skeleton className="h-32 w-full rounded-lg" />
            <Skeleton className="h-48 w-full rounded-lg" />
            <Skeleton className="h-24 w-full rounded-lg" />
          </div>
        </div>
      </div>
    </div>
  )
}
