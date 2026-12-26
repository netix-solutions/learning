'use client';
import Link from 'next/link';
import {Icon} from '@/components/ui/Icon';
export default function ReadingError({reset}:{reset:()=>void}){return <main className="app-screen items-center justify-center p-6 text-center"><h1 className="headline text-4xl">Your books need a moment.</h1><p className="my-5 text-lg">We couldn’t load your saved reading progress. Please try again.</p><button className="btn-pop min-h-14 bg-[var(--action)] px-7 text-lg text-white" onClick={reset}><Icon name="retry"/>Try again</button><Link href="/home" className="mt-3 block p-3 font-semibold underline underline-offset-4">Back home</Link></main>;}
