import { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft, ArrowRight, Check, Eye, EyeOff, LogOut, Mail, MapPin, MessageCircle, UserRound, X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import { copy } from './accountCopy';

function Field({ name, label, error, children, ...input }) {
  const id = 'customer-account-' + name;
  return (
    <div className="customer-account-field">
      <label htmlFor={id}>{label}</label>
      <div className="customer-account-input">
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

function PasswordField({ name, label, autoComplete, error, t }) {
  const [visible, setVisible] = useState(false);
  const Icon = visible ? EyeOff : Eye;
  return (
    <Field name={name} label={label} type={visible ? 'text' : 'password'} autoComplete={autoComplete} error={error}>
      <button className="customer-account-icon customer-account-password" type="button"
        aria-label={t(visible ? 'hide' : 'show') + ' · ' + label} onClick={() => setVisible(value => !value)}>
        <Icon size={18} aria-hidden="true" />
      </button>
    </Field>
  );
}

function ConsentField({ name, href, error, t }) {
  const id = 'customer-account-' + name;
  return (
    <div className="customer-account-consent">
      <div className="customer-account-check">
        <input id={id} name={name} type="checkbox" required aria-invalid={error ? true : undefined}
          aria-labelledby={id + '-label ' + id + '-link'}
          aria-describedby={error ? 'customer-account-error-' + name : undefined} />
        <label id={id + '-label'} htmlFor={id}>{t('agree')}</label>
        <a id={id + '-link'} href={href} target="_blank" rel="noopener noreferrer">{t(name)}</a>
      </div>
      {error && <span id={'customer-account-error-' + name} role="alert">{error}</span>}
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

  for (const name of ['terms', 'privacy']) {
    if (fields[name] && !fields[name].checked) errors[name] = 'requiredConsent';
  }
  return errors;
}

function AccountForm({ panel, profile, actions, policyLinks, t }) {
  const [errors, setErrors] = useState({});
  const [unavailable, setUnavailable] = useState(false);
  const signIn = panel === 'signIn';
  const register = panel === 'register';
  const forgot = panel === 'forgot';
  const reset = panel === 'reset';
  const editing = panel === 'profile';

  function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const invalid = validate(form);
    setErrors(invalid);
    setUnavailable(false);
    const first = Object.keys(invalid)[0];
    if (first) {
      requestAnimationFrame(() => form.elements[first]?.focus());
      return;
    }

    if (form.elements.password) form.elements.password.value = '';
    if (form.elements.confirmation) form.elements.confirmation.value = '';
    setUnavailable(true);
  }

  const issue = field => errors[field] ? t(errors[field]) : undefined;
  return (
    <>
      {(signIn || register) && (
        <>
          <button type="button" className="customer-account-kakao" onClick={() => setUnavailable(true)}>
            <MessageCircle size={20} fill="currentColor" aria-hidden="true" />
            {t('kakao')}
          </button>
          <p className="customer-account-divider">{t('emailOption')}</p>
        </>
      )}
      <form className="customer-account-form" noValidate onSubmit={submit}>
        <fieldset>
          {(register || editing) && (
            <Field name="name" label={t('name')} autoComplete="name" maxLength={80} defaultValue={profile?.name} error={issue('name')} />
          )}
          {!reset && !editing && (
            <Field name="email" label={t('email')} type="email" autoComplete={signIn ? 'username' : 'email'}
              autoCapitalize="none" spellCheck={false} maxLength={254} error={issue('email')} />
          )}
          {editing && <p className="customer-account-address">{profile.email}</p>}
          {(signIn || register || reset) && (
            <PasswordField name="password" label={t(reset ? 'newPassword' : 'password')}
              autoComplete={signIn ? 'current-password' : 'new-password'} error={issue('password')} t={t} />
          )}
          {(register || reset) && (
            <PasswordField name="confirmation" label={t('confirm')} autoComplete="new-password" error={issue('confirmation')} t={t} />
          )}
          {signIn && (
            <div className="customer-account-options">
              <label className="customer-account-check"><input name="remember" type="checkbox" />{t('remember')}</label>
              <button type="button" className="customer-account-link" onClick={() => actions.show('forgot')}>{t('forgot')}</button>
            </div>
          )}
          {register && policyLinks?.terms && policyLinks?.privacy && (
            <div className="customer-account-policies">
              <ConsentField name="terms" href={policyLinks.terms} t={t} error={issue('terms')} />
              <ConsentField name="privacy" href={policyLinks.privacy} t={t} error={issue('privacy')} />
            </div>
          )}
          <button type="submit" className="customer-account-primary">
            {t(forgot ? 'send' : editing ? 'save' : panel)}
            <ArrowRight size={17} aria-hidden="true" />
          </button>
          {unavailable && <p className="customer-account-feedback" role="alert">{t('unavailable')}</p>}
        </fieldset>
      </form>
      {(signIn || register) && (
        <p className="customer-account-switch">
          {t(signIn ? 'newHere' : 'haveAccount')}{' '}
          <button type="button" className="customer-account-link"
            onClick={() => actions.show(signIn ? 'register' : 'signIn')}>{t(signIn ? 'register' : 'signIn')}</button>
        </p>
      )}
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
        <Link to="/my-trip" onClick={actions.close}>{isKorean ? '내 여행' : 'Chuyến đi của tôi'}<ArrowRight size={17} aria-hidden="true" /></Link>
        <button type="button" onClick={actions.signOut}><LogOut size={19} aria-hidden="true" />{t('signOut')}</button>
      </div>
    </>
  );
}

const formPanels = new Set(['signIn', 'register', 'forgot', 'reset', 'profile']);

export default function AccountDialog({ panel, profile, actions, policyLinks, email }) {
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
    contentRef.current.scrollTop = 0;
    titleRef.current.focus({ preventScroll: true });
  }, [panel]);

  const showBack = ['forgot', 'reset', 'profile', 'recovery', 'verify'].includes(panel);
  const backPanel = panel === 'profile' ? 'account' : panel === 'reset' ? 'forgot' : panel === 'verify' ? 'register' : 'signIn';
  const mail = panel === 'verify' || panel === 'recovery';
  const intro = copy[panel + 'Intro'] ? t(panel + 'Intro') : null;

  return (
    <dialog ref={dialogRef} className="customer-account-dialog" data-panel={panel} aria-labelledby="customer-account-title"
      lang={isKorean ? 'ko' : 'vi'} data-lenis-prevent
      onCancel={event => { event.preventDefault(); actions.close(); }}
      onClick={event => { if (event.target === event.currentTarget) actions.close(); }}>
      <div className="customer-account-shell">
        <figure className="customer-account-photo">
          <img src="/assets/home/hero/da-nang.webp" alt="" width="1920" height="1080" />
          <figcaption><MapPin size={16} aria-hidden="true" />{t('photoLocation')}</figcaption>
        </figure>
        <section className="customer-account-content" ref={contentRef} data-lenis-prevent>
          <div className="customer-account-bar">
            {showBack && (
              <button type="button" className="customer-account-icon" aria-label={t('back')} onClick={() => actions.show(backPanel)}>
                <ArrowLeft size={21} aria-hidden="true" />
              </button>
            )}
            <span className="customer-account-brand">SUPER <b>EZ</b> TOUR</span>
            <button type="button" className="customer-account-icon customer-account-close" aria-label={t('close')} onClick={actions.close}>
              <X size={22} aria-hidden="true" />
            </button>
          </div>
          <div className="customer-account-panel" key={panel}>
            {mail && <Mail className="customer-account-state-icon" size={24} aria-hidden="true" />}
            {panel === 'resetDone' && <Check className="customer-account-state-icon" size={24} aria-hidden="true" />}
            <h2 id="customer-account-title" tabIndex={-1} ref={titleRef}>{t(panel)}</h2>
            {intro && <p className="customer-account-intro">{intro}</p>}
            {formPanels.has(panel) && <AccountForm panel={panel} profile={profile} actions={actions} policyLinks={policyLinks} t={t} />}
            {panel === 'account' && <AccountMenu profile={profile} actions={actions} t={t} />}
            {mail && (
              <>
                {email && <p className="customer-account-address">{email}</p>}
                <button type="button" className="customer-account-primary"
                  onClick={() => actions.show('signIn')}>
                  {t('signIn')}<ArrowRight size={17} aria-hidden="true" />
                </button>
              </>
            )}
            {panel === 'resetDone' && <button type="button" className="customer-account-primary" onClick={() => actions.show('signIn')}>{t('signIn')}</button>}
          </div>
        </section>
      </div>
    </dialog>
  );
}
