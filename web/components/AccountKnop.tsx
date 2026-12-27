'use client';
import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { HINT_COOKIE, HINT_SECONDEN } from '@/lib/klant/hint';

const isIngelogd = () => document.cookie.split('; ').includes(`${HINT_COOKIE}=1`);

/**
 * De knop rechts in het menu. De pagina's komen kant-en-klaar uit de cache, dus de server weet daar niet
 * wie er kijkt. Een cookie zonder geheim zegt alleen of er iemand is ingelogd; toegang geeft hij niet.
 */
export function AccountKnop() {
  const pad = usePathname();
  const [ingelogd, setIngelogd] = useState(false);

  useEffect(() => {
    // /account opent alleen met een geldige sessie, /inloggen alleen zonder. Zo herstelt een verouderde cookie zichzelf.
    if (/^\/account(\/|$)/.test(pad)) document.cookie = `${HINT_COOKIE}=1; path=/; max-age=${HINT_SECONDEN}; samesite=lax`;
    else if (pad === '/inloggen') document.cookie = `${HINT_COOKIE}=; path=/; max-age=0; samesite=lax`;
    setIngelogd(isIngelogd());
  }, [pad]);

  return <Link href={ingelogd ? '/account' : '/inloggen'} className={`nav-knop${ingelogd ? ' ingelogd' : ''}`} prefetch={false}>{ingelogd ? 'Mijn account' : 'Inloggen'}</Link>;
}
