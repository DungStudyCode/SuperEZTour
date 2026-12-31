import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, Eye, EyeOff, LogOut, LockKeyhole, Mail, MapPin, MessageCircle, UserRound, X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { copy } from './accountCopy';

function Field({ name, label, error, children, ...input }) {
  const id = 'customer-account-' + name;
  const Icon = name === 'name' ? UserRound : name === 'email' ? Mail : LockKeyhole;
  return (
    <div className="customer-account-field">
      <label htmlFor={id}>{label}</label>
      <div className="customer-account-input">
        <Icon className="customer-account-prefix" size={17} strokeWidth={1.75} aria-hidden="true" />
        <input
          id={id}
          name={name}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? id + '-error' : undefined}
          required
          {...input}
        />
        {children}
      </div>
      <span className="customer-account-field-message" id={id + '-error'} role={error ? 'alert' : undefined}>{error}</span>
    </div>
  );
}

function PasswordField({ name, label, autoComplete, error, t, placeholder }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field name={name} label={label} placeholder={placeholder} type={visible ? 'text' : 'password'} autoComplete={autoComplete} error={error}>
      <button className="customer-account-icon customer-account-password" type="button"
        aria-label={t(visible ? 'hide' : 'show') + ' · ' + label} onClick={() => setVisible(value => !value)}>
        <Icon size={18} aria-hidden="true" />
      </button>
    </Field>
  );
}

function ConsentField({ links, error, t, onChange }) {
  return (
    <div className="customer-account-consent">
      <label className="customer-account-check">
        <input name="consent" type="checkbox" required onChange={onChange} aria-invalid={error ? true : undefined}
          aria-describedby={error ? 'customer-account-error-consent' : undefined} />
        <span>{t('agree')}<a href={links.terms} target="_blank" rel="noopener noreferrer">{t('terms')}</a>
          {t('policyAnd')}<a href={links.privacy} target="_blank" rel="noopener noreferrer">{t('privacy')}</a>{t('agreeEnd')}</span>
      </label>
      {error && <span id="customer-account-error-consent" role="alert">{error}</span>}
    </div>
  );
}

function validate(form) {
  const fields = form.elements;
  const errors = {};
  if (fields.name && !fields.name.value.trim()) errors.name = 'invalidName';
  if (fields.email && !fields.email.validity.valid) errors.email = 'invalidEmail';

  if (fields.password && !fields.password.value) errors.password = 'requiredPassword';
  else if (fields.confirmation && fields.password.value.length < 8) errors.password = 'shortPassword';
  if (fields.confirmation && fields.confirmation.value !== fields.password.value) errors.confirmation = 'mismatch';

  if (fields.consent && !fields.consent.checked) errors.consent = 'requiredConsent';
  return errors;
}

function AccountForm({ panel, profile, actions, policyLinks, t }) {
  const [errors, setErrors] = useState({});
  const [failure, setFailure] = useState(null);
  const [pending, setPending] = useState(false);
  const formRef = useRef(null);
  const signIn = panel === 'signIn';
  const register = panel === 'register';
  const forgot = panel === 'forgot';
  const reset = panel === 'reset';
  const editing = panel === 'profile';

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const invalid = validate(form);
    setErrors(invalid);
    setFailure(null);
    const first = Object.keys(invalid)[0];
    if (first) {
      requestAnimationFrame(() => form.elements[first]?.focus());
      return;
    }

    const data = actions.authenticate && !editing ? Object.fromEntries(new FormData(form)) : null;
    if (form.elements.password) form.elements.password.value = '';
    if (form.elements.confirmation) form.elements.confirmation.value = '';
    if (!data) {
      setFailure('unavailable');
      return;
    }
    setPending(true);
    try {
      await actions.authenticate(panel, data);
    } catch (error) {
      setFailure(({EMAIL_UNAVAILABLE:'emailUnavailable',INVALID_EMAIL:'invalidEmail',INVALID_CREDENTIALS:'invalidCredentials',ACCOUNT_LOCKED:'locked',EMAIL_NOT_VERIFIED:'unverified',INVALID_TOKEN:'invalidToken',RATE_LIMITED:'rateLimited'})[error.code] || (error.status === 429 ? 'rateLimited' : 'unavailable'));
    } finally {
      setPending(false);
    }
  }

  async function kakao() {
    if (!actions.kakao) {
      setFailure('unavailable');
      return;
    }
    const fields = formRef.current.elements;
    if (register && !fields.consent?.checked) {
      setErrors({ consent: 'requiredConsent' });
      fields.consent?.focus();
      return;
    }
    setPending(true);
    try { await actions.kakao({consent:fields.consent?.checked?'on':undefined}); }
    catch { setFailure('unavailable'); setPending(false); }
  }

  const issue = field => errors[field] ? t(errors[field]) : undefined;
  return (
    <>
      {actions.capabilities?.kakaoEnabled !== false && (signIn || register) && (
        <>
          <button type="button" className="customer-account-kakao" onClick={kakao} disabled={pending}>
            <MessageCircle size={20} fill="currentColor" aria-hidden="true" />
            {t('kakao')}
          </button>
          <p className="customer-account-divider">{t('emailOption')}</p>
        </>
      )}
      <form ref={formRef} className="customer-account-form" noValidate onSubmit={submit} aria-busy={pending}>
        <fieldset disabled={pending}>
          {(register || editing) && (
            <Field name="name" placeholder={register ? t('nameHint') : undefined} label={t('name')} autoComplete="name" maxLength={80} defaultValue={profile?.name} error={issue('name')} />
          )}
          {!reset && !editing && (
            <Field name="email" label={t('email')} type="email" placeholder={signIn || register ? t('emailHint') : undefined} autoComplete={signIn ? 'username' : 'email'}
              autoCapitalize="none" spellCheck={false} maxLength={254} error={issue('email')} />
          )}
          {editing && <p className="customer-account-address">{profile.email}</p>}
          {(signIn || register || reset) && (
            <PasswordField name="password" placeholder={register ? t('passwordHint') : signIn ? t('enterPassword') : undefined} label={t(reset ? 'newPassword' : 'password')}
              autoComplete={signIn ? 'current-password' : 'new-password'} error={issue('password')} t={t} />
          )}
          {(register || reset) && (
            <PasswordField name="confirmation" placeholder={register ? t('repeatHint') : undefined} label={t('confirm')} autoComplete="new-password" error={issue('confirmation')} t={t} />
          )}
          {signIn && (
            <div className="customer-account-options">
              <label className="customer-account-check"><input name="remember" type="checkbox" />{t('remember')}</label>
              {actions.capabilities?.emailEnabled !== false && <button type="button" className="customer-account-link" onClick={() => actions.show('forgot')}>{t('forgot')}</button>}
            </div>
          )}
          {register && policyLinks?.terms && policyLinks?.privacy && (
            <div className="customer-account-policies">
              <ConsentField links={policyLinks} t={t} error={issue('consent')}
                onChange={() => setErrors(current => ({ ...current, consent: undefined }))} />
            </div>
          )}
          <button type="submit" className="customer-account-primary">
            {t(pending ? 'sending' : forgot ? 'send' : editing ? 'save' : panel)}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          {failure && <p className="customer-account-feedback" role="alert">{t(failure)}</p>}
          {failure === 'unverified' && <button type="button" className="customer-account-link" onClick={async () => {
            try { await actions.requestVerification(formRef.current.elements.email.value); }
            catch { setFailure('unavailable'); }
          }}>{t('resend')}</button>}
        </fieldset>
      </form>

    </>
  );
}

function AccountMenu({ profile, actions, t }) {
  const { isKorean } = useLanguage();
  return (
    <>
      <div className="customer-account-identity">
        <UserRound size={24} aria-hidden="true" />
        <div><strong>{profile.name || t('traveler')}</strong><p>{profile.email}</p></div>
      </div>
      <div className="customer-account-menu">
        <button type="button" onClick={() => actions.show('profile')}><UserRound size={19} aria-hidden="true" />{t('profile')}<ArrowRight size={17} aria-hidden="true" /></button>
        <Link to="/bookings" onClick={actions.close}>{isKorean ? '내 여행' : 'Chuyến đi của tôi'}<ArrowRight size={17} aria-hidden="true" /></Link>
        <Link to="/account/requests" onClick={actions.close}>{t("requests")}</Link>
        <Link to="/account/security" onClick={actions.close}>{t("security")}</Link>
        <button type="button" onClick={actions.signOut}><LogOut size={19} aria-hidden="true" />{t('signOut')}</button>
      </div>
    </>
  );
}

const formPanels = new Set(['signIn', 'register', 'forgot', 'reset', 'profile']);

export default function AccountDialog({ panel, profile, actions, policyLinks, email, sessionError }) {
  const [resendStatus, setResendStatus] = useState(null);
  const dialogRef = useRef(null);
  const titleRef = useRef(null);
  const contentRef = useRef(null);
  const { isKorean } = useLanguage();
  const t = key => copy[key][isKorean ? 0 : 1];

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  useEffect(() => {
    setResendStatus(null);
    dialogRef.current.scrollTop = 0;
    contentRef.current.scrollTop = 0;
    titleRef.current.focus({ preventScroll: true });
  }, [panel]);

  async function resend() {
    if (resendStatus === 'sending') return;
    if (!actions.resendVerification) {
      setResendStatus('unavailable');
      return;
    }
    setResendStatus('sending');
    try {
      await actions.resendVerification();
      setResendStatus('resent');
    } catch {
      setResendStatus('unavailable');
    }
  }

  const auth = panel === 'signIn' || panel === 'register';
  const showBack = ['forgot', 'reset', 'profile', 'recovery', 'verify'].includes(panel);
  const backPanel = panel === 'profile' ? 'account' : panel === 'reset' ? 'forgot' : panel === 'verify' ? 'register' : 'signIn';
  const mail = panel === 'verify' || panel === 'recovery';
  const intro = copy[panel + 'Intro'] ? t(panel + 'Intro') : null;

  return (
    <dialog ref={dialogRef} className="customer-account-dialog" data-auth={auth || undefined} data-panel={panel} aria-labelledby="customer-account-title"
      lang={isKorean ? 'ko' : 'vi'} data-lenis-prevent
      onCancel={event => { event.preventDefault(); actions.close(); }}
      onClick={event => { if (event.target === event.currentTarget) actions.close(); }}>
      <div className="customer-account-shell">
        <figure className="customer-account-photo">
          <img src="/assets/home/hero/da-nang.webp" alt="" width="1920" height="1080" />
          {auth ? (
            <figcaption>
              <span className="customer-account-wordmark">SUPER <b>EZ</b> TOUR</span>
              <span className="customer-account-place"><MapPin size={15} aria-hidden="true" />{t('photoLocation')}</span>
            </figcaption>
          ) : <figcaption><MapPin size={16} aria-hidden="true" />{t('photoLocation')}</figcaption>}
        </figure>
        <section className="customer-account-content" ref={contentRef} data-lenis-prevent>
          <div className="customer-account-bar">
            {showBack && (
              <button type="button" className="customer-account-icon" aria-label={t('back')} onClick={() => actions.show(backPanel)}>
                <ArrowLeft size={21} aria-hidden="true" />
              </button>
            )}
            {auth && actions.capabilities?.registrationEnabled !== false ? (
              <div className="customer-account-modes">
                {['signIn', 'register'].map(mode => mode === panel
                  ? <span key={mode} aria-current="true">{t(mode)}</span>
                  : <button key={mode} type="button" onClick={() => actions.show(mode)}>{t(mode)}</button>)}
              </div>
            ) : <span className="customer-account-brand">SUPER <b>EZ</b> TOUR</span>}
            <button type="button" className="customer-account-icon customer-account-close" aria-label={t('close')} onClick={actions.close}>
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <div className="customer-account-panel" key={panel}>
            {mail && <Mail className="customer-account-state-icon" size={24} aria-hidden="true" />}
            {['resetDone','verified'].includes(panel) && <Check className="customer-account-state-icon" size={24} aria-hidden="true" />}
            <h2 id="customer-account-title" tabIndex={-1} ref={titleRef}>{t(auth ? panel + 'Title' : panel)}</h2>
            {intro && <p className="customer-account-intro">{intro}</p>}
            {sessionError && <p className="customer-account-feedback" role="alert">{t(sessionError)}</p>}
            {formPanels.has(panel) && <AccountForm panel={panel} profile={profile} actions={actions} policyLinks={policyLinks} t={t} />}
            {panel === 'account' && <AccountMenu profile={profile} actions={actions} t={t} />}
            {mail && (
              <>
                {email && <p className="customer-account-address">{email}</p>}
                {panel === 'verify' && <button type="button" className="customer-account-link" disabled={resendStatus === 'sending'} onClick={resend}>{t(resendStatus === 'sending' ? 'sending' : 'resend')}</button>}
                {['unavailable', 'resent'].includes(resendStatus) && <p role={resendStatus === 'resent' ? 'status' : 'alert'} className="customer-account-feedback">{t(resendStatus)}</p>}
                <button type="button" className="customer-account-primary"
                  onClick={() => actions.show('signIn')}>
                  {t('signIn')}<ArrowRight size={17} aria-hidden="true" />
                </button>
              </>
            )}
            {['resetDone','verified'].includes(panel) && <button type="button" className="customer-account-primary" onClick={() => actions.show('signIn')}>{t('signIn')}</button>}
          </div>
        </section>
      </div>
    </dialog>
  );
}
