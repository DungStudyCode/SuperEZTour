import { createContext, lazy, Suspense, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { UserRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { clearMergedGuestTrips, connectTripAccount } from '../my-trip/store';
import { customerRequest, createAccountAdapter, setVerifiedCustomerContact } from './customerApi';
import { copy } from './accountCopy';
import './customerAccount.css';

const AccountDialog = lazy(() => import('./AccountDialog'));
const AccountContext = createContext(null);
const localUi = import.meta.env.DEV && typeof window !== 'undefined' && window.location.hostname === 'localhost';

export function CustomerAccountProvider({ children, verifiedProfile, onSignOut, policyLinks }) {
  const isolated = verifiedProfile !== undefined;
  const { isKorean } = useLanguage();
  const locale = isKorean ? 'ko' : 'vi';
  const location = useLocation();
  const navigate = useNavigate();
  const [panel, setPanel] = useState(null);
  const [profile, setProfile] = useState(null);
  const [sessionCheck, setSessionCheck] = useState(0);
  const [state, setState] = useState('guest');
  const [config, setConfig] = useState(null);
  const [configAttempt, setConfigAttempt] = useState(0);
  const [email, setEmail] = useState('');
  const [sessionError, setSessionError] = useState(null);
  const trigger = useRef(null);
  const token = useRef('');
  const generation = useRef(0);
  const sessionActive = useRef(false);

  async function refreshFor(current, broadcast = false) {
    const generationId = ++generation.current;
    try {
      const next = await customerRequest('/session');
      if (generationId !== generation.current) return;
      sessionActive.current = true;
      setVerifiedCustomerContact(next);
      setProfile(next);
      setPanel(currentPanel => ['signIn','register','verify'].includes(currentPanel) ? null : currentPanel);
      setState('ready');
      await connectTripAccount(next.id);
    } catch (error) {
      if (generationId !== generation.current) return;
      sessionActive.current = false;
      setVerifiedCustomerContact(null);
      setProfile(null);
      setState(error.code === 'ACCOUNT_LOCKED' ? 'locked' :
        error.code === 'SESSION_EXPIRED' || current ? 'expired' : 'guest');
      await connectTripAccount(null);
    }
    if (generationId === generation.current) setSessionCheck(generationId);
    if (broadcast) {
      const channel = new BroadcastChannel('superez-customer-session');
      channel.postMessage('changed');
      channel.close();
    }
  }

  useEffect(() => {
    if (isolated) return;
    const abort = new AbortController();
    customerRequest('/config', { signal: abort.signal }).then(value => {
      if (!abort.signal.aborted) setConfig(value);
    }).catch(() => {});
    return () => abort.abort();
  }, [isolated, configAttempt]);

  useEffect(() => {
    if (isolated || !config) return;
    const epochRef = generation;
    void refreshFor(false);
    const channel = new BroadcastChannel('superez-customer-session');
    const refresh = () => void refreshFor(false);
    const timer = window.setInterval(() => { if (document.visibilityState === "visible" && sessionActive.current) void refresh(); }, 30000);
    channel.addEventListener('message', refresh);
    window.addEventListener('focus', refresh);
    window.addEventListener('customer-session-changed', refresh);
    return () => {
      ++epochRef.current;
      channel.close();
      window.clearInterval(timer);
      window.removeEventListener('focus', refresh);
      window.removeEventListener('customer-session-changed', refresh);
    };
  }, [config, isolated]);

  useEffect(() => {
    if (isolated || !config || location.pathname !== '/account/action' || !location.hash) return;
    const params = new URLSearchParams(location.hash.slice(1));
    const kind = params.get('kind');
    token.current = params.get('token') || '';
    navigate('/account/action', { replace: true });
    if (config.emailEnabled === false) { token.current = ''; setPanel('signIn'); return; }
    if (kind === 'reset') {
      setPanel('reset');
      return;
    }
    if (kind === 'verify' || kind === 'change-email') {
      customerRequest('/' + kind,{method:'POST',body:{token:token.current}}).then(() => {
        token.current = '';
        void refreshFor(false,true);
        setPanel('verified');
      }).catch(() => {
        token.current = '';
        setSessionError('invalidToken');
        setPanel('signIn');
      });
      return;
    }
    token.current = '';
    setSessionError('unavailable');
    setPanel('signIn');
  }, [config, isolated, location.hash, location.pathname, navigate]);

  const customerId = profile?.id;
  const adapter = useMemo(() => config ? createAccountAdapter({
    customerId, state, locale, refresh: broadcast => refreshFor(Boolean(customerId),broadcast),
    clearGuestTrips: clearMergedGuestTrips,
  }) : undefined, [config, customerId, state, locale]);

  if (!config && !localUi && !isolated) return children;
  const displayed = isolated ? verifiedProfile : profile;
  const post = (path, body) => customerRequest(path, { method: 'POST', body, customerId });
  const policy = policyLinks ?? (config?.terms && {terms:config.terms,privacy:config.privacy});

  async function signOut() {
    if (isolated) {
      onSignOut?.();
      setPanel(null);
      return;
    }
    try {
      await post('/logout', {});
      await refreshFor(false,true);
      setPanel(null);
    } catch {
      setSessionError('unavailable');
      setPanel('account');
    }
  }

  const actions = {
    open(element, view = 'account') {
      if (!isolated && !config) setConfigAttempt(attempt => attempt + 1);
      trigger.current = element;
      setSessionError(null);
      setPanel(displayed ? view : 'signIn');
    },
    close() {
      token.current = '';
      setPanel(null);
      setSessionError(null);
      requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
    },
    show(next) {
      if (next !== 'reset') token.current = '';
      setSessionError(null);
      setPanel(next);
    },
    signOut,
    capabilities: config,
    ...(config && {
      async authenticate(view, input) {
        if (view === 'signIn') {
          await post('/login',{email:input.email,password:input.password,remember:input.remember==='on'});
          await refreshFor(false,true);
          setPanel(null);
        } else if (view === 'register') {
          const result = await post('/register',{email:input.email,password:input.password,name:input.name,locale,
            terms:input.consent==='on',privacy:input.consent==='on',consentVersion:config.consentVersion});
          if (result.created) {
            await refreshFor(false,true);
            setPanel(null);
          } else {
            setEmail(input.email);
            setPanel('verify');
          }
        } else if (view === 'forgot') {
          await post('/forgot',{email:input.email,locale});
          setEmail(input.email);
          setPanel('recovery');
        } else if (view === 'reset') {
          await post('/reset',{token:token.current,password:input.password});
          token.current = '';
          await refreshFor(false,true);
          setPanel('resetDone');
        }
      },
      requestVerification: async address => { await post('/resend',{email:address,locale}); setEmail(address); setPanel('verify'); },
      resendVerification: email ? () => post('/resend',{email,locale}) : undefined,
      kakao: config.kakaoEnabled ? async input => {
        const result = await post('/kakao',{locale,terms:input.consent==='on',privacy:input.consent==='on',consentVersion:config.consentVersion});
        window.location.assign(result.url);
      } : undefined,
    }),
  };

  return (
    <AccountContext.Provider value={{ profile: displayed, sessionCheck, panel, open: actions.open, signOut, adapter }}>
      {children}
      {panel && (
        <Suspense fallback={null}>
          <AccountDialog panel={panel} profile={displayed} policyLinks={policy} email={email}
            sessionError={sessionError} actions={actions} />
        </Suspense>
      )}
    </AccountContext.Provider>
  );
}

export function useCustomerAccount() {
  return useContext(AccountContext);
}

export function CustomerAccountButton({ showLabel = false } = {}) {
  const account = useCustomerAccount();
  const { isKorean } = useLanguage();
  if (!account) return null;
  const label = account.profile
    ? (isKorean ? '계정' : 'Tài khoản')
    : copy.account[isKorean ? 0 : 1];
  return (
    <button
      type="button"
      className="customer-account-trigger"
      aria-haspopup="dialog"
      aria-label={label}
      title={label}
      onClick={(event) => account.open(event.currentTarget)}
    >
      <UserRound size={18} strokeWidth={1.65} aria-hidden="true" />
      {showLabel && <span className="customer-account-trigger__label">{label}</span>}
      {account.profile && <span className="customer-account-trigger__signed" aria-hidden="true" />}
    </button>
  );
}
