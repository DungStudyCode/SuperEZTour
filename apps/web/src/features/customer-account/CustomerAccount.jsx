import { createContext, lazy, Suspense, useContext, useRef, useState } from 'react';
import { UserRound } from 'lucide-react';
import { useLanguage } from '../../context/LanguageContext';
import { copy } from './accountCopy';
import './customerAccount.css';

const AccountDialog = lazy(() => import('./AccountDialog'));
const AccountContext = createContext(null);
const accountUiEnabled = import.meta.env.DEV &&
  typeof window !== 'undefined' && window.location.hostname === 'localhost';

export function CustomerAccountProvider({ children, verifiedProfile = null, onSignOut, policyLinks }) {
  const [panel, setPanel] = useState(null);
  const trigger = useRef(null);

  if (!accountUiEnabled) return children;

  function signOut() {
    onSignOut?.();
    setPanel(null);
  }

  const actions = {
    open(element, view = 'account') {
      trigger.current = element;
      setPanel(verifiedProfile ? view : 'signIn');
    },
    close() {
      setPanel(null);
      requestAnimationFrame(() => trigger.current?.focus({ preventScroll: true }));
    },
    show: setPanel,
    signOut,
  };

  return (
    <AccountContext.Provider value={{ profile: verifiedProfile, open: actions.open, signOut }}>
      {children}
      {panel && (
        <Suspense fallback={null}>
          <AccountDialog panel={panel} profile={verifiedProfile} policyLinks={policyLinks} actions={actions} />
        </Suspense>
      )}
    </AccountContext.Provider>
  );
}

export function useCustomerAccount() {
  return useContext(AccountContext);
}

export function CustomerAccountButton() {
  const account = useCustomerAccount();
  const { isKorean } = useLanguage();
  if (!account) return null;
  const label = copy.account[isKorean ? 0 : 1];

  return (
    <button
      type="button"
      className="customer-account-trigger"
      aria-haspopup="dialog"
      aria-label={label}
      title={label}
      onClick={event => account.open(event.currentTarget)}
    >
      <UserRound size={18} aria-hidden="true" />
      {account.profile && <span className="customer-account-trigger__signed" aria-hidden="true" />}
    </button>
  );
}

