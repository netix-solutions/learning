import Link from 'next/link';
import { BrandLogo } from '@/components/BrandLogo';
import { Icon } from '@/components/ui/Icon';

/** `over` floats on the 3D world at the top of the front page. */
export function MarketingNav({ over = false }: { over?: boolean }) {
  return <nav aria-label="Main navigation" className={`marketing-nav${over ? ' is-over' : ''}`} data-silent-click>
    <div className="marketing-nav-inner wrap">
      <BrandLogo href="/" />
      <div className="marketing-nav-info"><Link href="/about">About</Link><Link href="/pricing">Pricing</Link></div>
      <div className="marketing-login-links" aria-label="Choose your login">
        <Link href="/kids"><Icon name="smile" />Kids log in</Link>
        <Link href="/login"><Icon name="user" />Parents log in</Link>
      </div>
      <Link href="/signup" className="marketing-nav-signup">Join SunSharp</Link>
    </div>
  </nav>;
}
