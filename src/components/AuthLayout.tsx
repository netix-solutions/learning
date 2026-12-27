import type { ReactNode } from 'react';
import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { FitBox } from '@/components/app/FitBox';
import { LegalLinks } from '@/components/LegalLinks';
import { Icon } from '@/components/ui/Icon';
import { SunBuddy } from '@/components/ui/SunBuddy';

export function AuthLayout({ title, intro, formTitle, formHint, children, switchHref, switchLabel, tone = 'parent' }: { title: string; intro: string; formTitle: string; formHint?: string; children: ReactNode; switchHref?: string; switchLabel?: string; tone?: 'kid' | 'parent' }) {
  return <main className="app-screen auth-page" data-tone={tone}>
    <section className="auth-intro">
      <BrandLogo />
      <h1 className="headline">{title}</h1>
      <p>{intro}</p>
      <SunBuddy watch ticklish className="auth-art" />
    </section>
    <FitBox className="auth-side" innerClassName="auth-side-inner" min={0.55} max={1.1}>
      <section className="auth-form-panel"><h2>{formTitle}</h2>{formHint && <p>{formHint}</p>}{children}</section>
      {switchHref && <Link className="auth-switch" href={switchHref}>{switchLabel}<Icon name="right" size={20} /></Link>}
      <LegalLinks />
    </FitBox>
  </main>;
}
