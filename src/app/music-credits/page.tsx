import Link from 'next/link';
export const metadata = { title: 'Music & sound credits — SunSharp' };
export default function MusicCredits() {
  return <main className="mx-auto max-w-3xl px-5 py-10 text-slate-800">
    <Link href="/home" className="btn-pop bg-white px-5">Back to SunSharp</Link>
    <h1 className="headline mt-8 text-4xl sm:text-5xl">Music & sound credits</h1>
    <section className="mt-7 rounded-3xl bg-white p-6"><h2 className="text-2xl font-bold">Music</h2>
      <p className="mt-3 leading-relaxed">Every land has its own tune. The music was made for SunSharp with ElevenLabs.</p>
    </section>
    <section className="mt-5 rounded-3xl bg-white p-6"><h2 className="text-2xl font-bold">Sound effects</h2>
      <p className="mt-3 leading-relaxed">The hops, splashes, whistles and cheers were made for SunSharp with ElevenLabs.</p>
    </section>
  </main>;
}
