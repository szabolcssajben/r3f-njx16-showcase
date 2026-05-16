import Canvas3d from '@/components/canvas3d'

export default function Home() {
  return (
    <div className="flex h-dvh flex-col">
      <header className="flex h-12 shrink-0 items-center border-b border-white/10 bg-zinc-900 px-4">
        <h1 className="text-sm font-semibold tracking-tight text-zinc-100">
          R3F Showcase
        </h1>
      </header>
      <div className="relative min-h-0 flex-1">
        <Canvas3d />
      </div>
    </div>
  )
}
