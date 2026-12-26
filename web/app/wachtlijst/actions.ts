'use server';
import { redirect } from 'next/navigation';
import { bevestigWachtlijst, meldAfWachtlijst } from '@/lib/wachtlijst';

export async function bevestigAction(fd: FormData) {
  const token = String(fd.get('token') ?? '');
  await bevestigWachtlijst(token);
  redirect(`/wachtlijst/${encodeURIComponent(token)}`);
}

export async function afmeldAction(fd: FormData) {
  await meldAfWachtlijst(String(fd.get('token') ?? ''));
  redirect('/wachtlijst/afgemeld');
}
