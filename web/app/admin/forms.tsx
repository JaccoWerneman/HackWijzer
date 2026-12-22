'use client';

import { useActionState, useState } from 'react';
import { useFormStatus } from 'react-dom';
import {
  setupAction, loginAction, codeAction, confirmTotpAction, addBlockAction,
  changePasswordAction, newCodesAction, inviteAction, acceptInviteAction, type FormState,
} from './actions';

function Submit({ children, className = 'btn' }: { children: React.ReactNode; className?: string }) {
  const { pending } = useFormStatus();
  return <button type="submit" className={className} disabled={pending}>{pending ? 'Even geduld…' : children}</button>;
}

function Msg({ state }: { state: FormState }) {
  if (state?.error) return <p className="form-error" role="alert">{state.error}</p>;
  if (state?.ok) return <p className="bh-ok" role="status">{state.ok}</p>;
  return null;
}

function CodeInput({ label = 'Code uit je authenticator-app', allowBackup = false }: { label?: string; allowBackup?: boolean }) {
  return (
    <>
      <label htmlFor="code">{label}</label>
      <input id="code" name="code" required autoFocus autoComplete="one-time-code"
        inputMode={allowBackup ? 'text' : 'numeric'} pattern={allowBackup ? undefined : '[0-9 ]{6,7}'}
        maxLength={allowBackup ? 12 : 7} placeholder={allowBackup ? '123456' : '123 456'} className="bh-code" />
    </>
  );
}

export function SetupForm() {
  const [state, action] = useActionState(setupAction, null);
  return (
    <form action={action} className="bh-form">
      <label htmlFor="setupcode">Instelcode</label>
      <input id="setupcode" name="setupcode" type="password" required autoComplete="off" />
      <p className="bh-hint">Dit is de waarde van ADMIN_SECRET in Vercel. Je hebt hem maar één keer nodig.</p>
      <label htmlFor="email">Je e-mailadres</label>
      <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state?.email} key={state?.email} />
      <label htmlFor="wachtwoord">Kies een wachtwoord</label>
      <input id="wachtwoord" name="wachtwoord" type="password" required minLength={12} autoComplete="new-password" />
      <label htmlFor="wachtwoord2">Nog een keer hetzelfde wachtwoord</label>
      <input id="wachtwoord2" name="wachtwoord2" type="password" required minLength={12} autoComplete="new-password" />
      <p className="bh-hint">Minstens 12 tekens. Een wachtwoordzin werkt prima, bijvoorbeeld drie losse woorden.</p>
      <Msg state={state} />
      <Submit>Beheerder aanmaken</Submit>
    </form>
  );
}

export function LoginForm() {
  const [state, action] = useActionState(loginAction, null);
  return (
    <form action={action} className="bh-form">
      <label htmlFor="email">E-mailadres</label>
      <input id="email" name="email" type="email" required autoFocus={!state?.email} autoComplete="username" defaultValue={state?.email} key={state?.email} />
      <label htmlFor="wachtwoord">Wachtwoord</label>
      <input id="wachtwoord" name="wachtwoord" type="password" required autoFocus={Boolean(state?.email)} autoComplete="current-password" />
      <Msg state={state} />
      <Submit>Verder</Submit>
    </form>
  );
}

export function CodeForm() {
  const [state, action] = useActionState(codeAction, null);
  const [backup, setBackup] = useState(false);
  return (
    <form action={action} className="bh-form">
      <CodeInput key={String(backup)} allowBackup={backup} label={backup ? 'Een van je reservecodes' : 'Code uit je authenticator-app'} />
      <Msg state={state} />
      <Submit>Inloggen</Submit>
      <button type="button" className="bh-link" onClick={() => setBackup(!backup)}>
        {backup ? 'Toch de code uit de app gebruiken' : 'Telefoon kwijt? Gebruik een reservecode'}
      </button>
    </form>
  );
}

function BackupCodes({ codes }: { codes: string[] }) {
  const [copied, setCopied] = useState(false);
  return (
    <div className="bh-codes">
      <p><b>Bewaar deze reservecodes</b> op een veilige plek, bijvoorbeeld in je wachtwoordmanager. Ben je je telefoon kwijt, dan kom je met één van deze codes toch binnen. Elke code werkt één keer. Je ziet ze maar één keer.</p>
      <ul>{codes.map((c) => <li key={c}><code>{c}</code></li>)}</ul>
      <button type="button" className="btn btn-ghost" onClick={() => navigator.clipboard.writeText(codes.join('\n')).then(() => setCopied(true))}>
        {copied ? 'Gekopieerd' : 'Kopieer alle codes'}
      </button>
    </div>
  );
}

export function TotpSetupForm() {
  const [state, action] = useActionState(confirmTotpAction, null);
  if (state?.codes) {
    return (
      <>
        <p className="bh-ok">Tweestapsverificatie staat aan.</p>
        <BackupCodes codes={state.codes} />
        <p><a className="btn" href="/admin">Ik heb ze bewaard, naar Beheer</a></p>
      </>
    );
  }
  return (
    <form action={action} className="bh-form">
      <CodeInput label="Vul de code van 6 cijfers uit de app in" />
      <Msg state={state} />
      <Submit>Koppelen</Submit>
    </form>
  );
}

export function BlockForm() {
  const [state, action] = useActionState(addBlockAction, null);
  return (
    <form action={action} className="bh-inline">
      <input name="hostnaam" required placeholder="voorbeeld.nl" aria-label="Domein" />
      <input name="reden" placeholder="Reden (alleen voor jezelf)" aria-label="Reden" maxLength={300} />
      <Submit>Toevoegen</Submit>
      <Msg state={state} />
    </form>
  );
}

export function PasswordForm() {
  const [state, action] = useActionState(changePasswordAction, null);
  return (
    <form action={action} className="bh-form">
      <input type="text" name="username" autoComplete="username" hidden readOnly />
      <label htmlFor="huidig">Huidig wachtwoord</label>
      <input id="huidig" name="huidig" type="password" required autoComplete="current-password" />
      <label htmlFor="nieuw">Nieuw wachtwoord</label>
      <input id="nieuw" name="nieuw" type="password" required minLength={12} autoComplete="new-password" />
      <label htmlFor="nieuw2">Nieuw wachtwoord nog een keer</label>
      <input id="nieuw2" name="nieuw2" type="password" required minLength={12} autoComplete="new-password" />
      <Msg state={state} />
      <Submit className="btn btn-ghost">Wachtwoord wijzigen</Submit>
    </form>
  );
}

export function NewCodesForm() {
  const [state, action] = useActionState(newCodesAction, null);
  if (state?.codes) return <BackupCodes codes={state.codes} />;
  return (
    <form action={action} className="bh-inline">
      <input name="code" required inputMode="numeric" autoComplete="one-time-code" placeholder="Code uit je app" aria-label="Code uit je app" maxLength={7} />
      <Submit className="btn btn-ghost">Nieuwe reservecodes maken</Submit>
      <Msg state={state} />
    </form>
  );
}

export function InviteForm() {
  const [state, action] = useActionState(inviteAction, null);
  const [copied, setCopied] = useState(false);
  if (state?.link) {
    return (
      <div className="bh-codes">
        <p><b>Uitnodigingslink</b> (werkt één keer, 3 dagen geldig). Stuur hem zelf door, bijvoorbeeld via WhatsApp. Je ziet hem maar één keer.</p>
        <input readOnly value={state.link} className="bh-linkbox" aria-label="Uitnodigingslink" onFocus={(e) => e.currentTarget.select()} />
        <p><button type="button" className="btn btn-ghost bh-small" onClick={() => navigator.clipboard.writeText(state.link!).then(() => setCopied(true))}>
          {copied ? 'Gekopieerd' : 'Kopieer link'}
        </button></p>
      </div>
    );
  }
  return (
    <form action={action} className="bh-inline">
      <input name="naam" placeholder="Voor wie (bijv. Jaron)" aria-label="Voor wie" maxLength={80} />
      <input name="code" required inputMode="numeric" autoComplete="one-time-code" placeholder="Code uit je app" aria-label="Code uit je app" maxLength={7} />
      <Submit className="btn btn-ghost">Maak uitnodigingslink</Submit>
      <Msg state={state} />
    </form>
  );
}

export function AcceptInviteForm({ token }: { token: string }) {
  const [state, action] = useActionState(acceptInviteAction, null);
  return (
    <form action={action} className="bh-form">
      <input type="hidden" name="token" value={token} />
      <label htmlFor="email">Je e-mailadres</label>
      <input id="email" name="email" type="email" required autoComplete="username" defaultValue={state?.email} key={state?.email} />
      <label htmlFor="wachtwoord">Kies een wachtwoord</label>
      <input id="wachtwoord" name="wachtwoord" type="password" required minLength={12} autoComplete="new-password" />
      <label htmlFor="wachtwoord2">Nog een keer hetzelfde wachtwoord</label>
      <input id="wachtwoord2" name="wachtwoord2" type="password" required minLength={12} autoComplete="new-password" />
      <p className="bh-hint">Minstens 12 tekens. Een wachtwoordzin werkt prima, bijvoorbeeld drie losse woorden.</p>
      <Msg state={state} />
      <Submit>Account aanmaken</Submit>
    </form>
  );
}
