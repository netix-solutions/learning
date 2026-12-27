'use client';
import type { CSSProperties } from 'react';
import Link from 'next/link';
import { AudioControls } from '@/components/AudioControls';
import { usePathname } from 'next/navigation';
import { Icon, type IconName } from '@/components/ui/Icon';
import { BrandLogo } from '@/components/BrandLogo';
import { SignOutButton } from '@/components/SignOutButton';
import { SwitchToParentButton } from '@/components/SwitchToParentButton';
import { isStudentRoute, studentTab } from '@/lib/student-routes';

const TABS: { id: string; label: string; href: string; icon: IconName }[] = [
  { id: 'home', label: 'Home', href: '/home', icon: 'home' },
  { id: 'practice', label: 'Practice', href: '/practice/daily', icon: 'bolt' },
  { id: 'learn', label: 'Lessons', href: '/learn', icon: 'bulb' },
  { id: 'rewards', label: 'My rewards', href: '/rewards', icon: 'gift' },
];

export function StudentNavigation() {
  const path = usePathname();
  if (!path || !isStudentRoute(path)) return null;
  const current = studentTab(path);
  return <header className="student-navigation">
    <div className="student-navigation-inner">
      <BrandLogo href="/home" />
      <nav aria-label="Student navigation" style={{ "--tab": TABS.findIndex(tab => tab.id === current) } as CSSProperties}>
        <span className="tab-pill" aria-hidden="true" />
        {TABS.map(tab => <Link key={tab.id} href={tab.href} aria-current={current === tab.id ? 'page' : undefined}><Icon name={tab.icon} size={26} /><span>{tab.label}</span></Link>)}
      </nav>
      <div className="student-tools"><AudioControls label="Sound and account"><SwitchToParentButton /><SignOutButton /></AudioControls><div className="student-grown-up"><SwitchToParentButton /></div><SignOutButton /></div>
    </div>
  </header>;
}
