'use server';
import { redirect } from 'next/navigation';
import { bevestig, meldAf } from '@/lib/herscan';

export async function bevestigAction(fd: FormData) {
  const token = String(fd.get('token') ?? '');
  const uit = await bevestig(token);
  redirect(`/herscan/bevestigen/${encodeURIComponent(token)}${uit === 'vol' ? '?vol=1' : ''}`);
}

export async function afmeldAction(fd: FormData) {
  const token = String(fd.get('token') ?? '');
  await meldAf(token);
  redirect(`/herscan/afmelden/${encodeURIComponent(token)}`);
}
