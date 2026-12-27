import { useState } from 'react';
import { VIETNAM_DESTINATIONS } from '../../data/vietnamDestinations';
import { useLanguage } from '../../context/LanguageContext';
import { Chat, Inbox, customerChat } from '../../../../../packages/ui/Chat';

export default function ChatPage() {
  const { isKorean, setLanguage } = useLanguage();
  const [ref, open] = useState(() => location.hash.slice(1));
  function select(value) {
    window.history.replaceState(window.history.state, '', location.pathname + (value ? '#' + value : ''));
    open(value);
  }
  return <main className="sez-chat-page">
    <nav><a href="/">Super EZ Tour</a><button type="button" onClick={() => setLanguage(isKorean ? 'vi' : 'ko')}>{isKorean ? 'VI' : 'KO'}</button></nav>
    {ref ? <Chat key={ref} reference={ref} call={customerChat} ko={isKorean} destination={id => VIETNAM_DESTINATIONS.find(x => x.id === id)?.[isKorean ? 'nameKr' : 'nameVi'] || id} back={() => select('')} />
      : <Inbox call={customerChat} ko={isKorean} destination={id => VIETNAM_DESTINATIONS.find(x => x.id === id)?.[isKorean ? 'nameKr' : 'nameVi'] || id} open={select} />}
  </main>;
}
