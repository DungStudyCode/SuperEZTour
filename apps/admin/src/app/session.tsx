import { createContext,useCallback,useContext,useEffect,useRef,useState } from 'react';
import type { ReactNode } from 'react';
import {flushSync} from 'react-dom';
import {useQueryClient} from '@tanstack/react-query';
import {AdminClient,AdminError} from '../api/client';
import type {Identity} from '../api/types';

type State={kind:'loading'|'guest'|'unavailable'}|{kind:'ready';identity:Identity};
type Context={api:AdminClient;state:State;refresh:()=>Promise<void>;login:(email:string,password:string)=>Promise<void>;change:(password:string,current?:string)=>Promise<void>;logout:()=>Promise<void>};
const Session=createContext<Context|null>(null);
export function useSession(){const value=useContext(Session);if(!value)throw Error('Session provider required');return value;}
export function SessionProvider({children}:{children:ReactNode}){
 const cache=useQueryClient();
 const [api]=useState(()=>new AdminClient());
 const [state,setState]=useState<State>({kind:'loading'});
 const channel=useRef<BroadcastChannel|null>(null);
 const generation=useRef(0);
 const current=useRef<Identity|null>(null);
 const discard=useCallback((kind:'guest'|'unavailable'='guest')=>{
  generation.current++; current.current=null; api.clear(); cache.clear(); setState({kind});
 },[api,cache]);
 const install=useCallback((identity:Identity,rotate=false)=>{
  const previous=current.current;
  if(rotate||!previous||previous.id!==identity.id||previous.role!==identity.role||previous.passwordChangeRequired!==identity.passwordChangeRequired){
   api.clear();cache.clear();generation.current++;
  }
  current.current=identity;setState({kind:'ready',identity});
 },[api,cache]);
 const refresh=useCallback(async()=>{
  const epoch=generation.current;
  try{const identity=await api.get<Identity>('/auth/me','auth_identity',undefined,true);if(epoch===generation.current)install(identity);}
  catch(error){if(epoch!==generation.current)return;discard(error instanceof AdminError&&error.status===401?'guest':'unavailable');}
 },[api,discard,install]);
 useEffect(()=>{
  const epochRef=generation;
  api.onSessionLost=()=>{discard();channel.current?.postMessage('logout');};
  const broadcast=typeof BroadcastChannel==='function'?new BroadcastChannel('superez-admin-session'):null;
  channel.current=broadcast;
  if(broadcast)broadcast.onmessage=event=>{
   if(event.data==='logout')discard();
   if(event.data==='recheck'){discard('unavailable');void refresh();}
  };
  const focus=()=>{if(current.current)void refresh();};
  const restored=(event:PageTransitionEvent)=>{
   if(event.persisted){discard('unavailable');void refresh();}
  };
  const leaving=(event:PageTransitionEvent)=>{
   if(event.persisted)flushSync(()=>discard('unavailable'));
  };
  window.addEventListener('focus',focus);
  window.addEventListener('pageshow',restored);
  window.addEventListener('pagehide',leaving);
  void refresh();
  return()=>{epochRef.current++;api.clear();window.removeEventListener('focus',focus);window.removeEventListener('pageshow',restored);window.removeEventListener('pagehide',leaving);broadcast?.close();api.onSessionLost=undefined;};
 },[api,discard,refresh]);
 async function login(email:string,password:string){
  let challenge:string;
  try{challenge=await api.token(true);}
  catch(error){if(!(error instanceof AdminError)||error.status!==401)throw error;challenge=await api.token(true);}
  const {data}=await api.write<Identity>('/auth/login','auth_identity',{email,password},{csrf:challenge,anonymous:true});
  install(data,true);channel.current?.postMessage('recheck');
 }
 async function change(password:string,currentPassword?:string){
  const {data}=await api.write<Identity>('/auth/change-password','auth_identity',{newPassword:password,...(currentPassword?{currentPassword}:{})});
  install(data,true);channel.current?.postMessage('recheck');
 }
 async function logout(){
  try{await api.write('/auth/logout','empty',{});}
  catch(error){discard('unavailable');throw error;}
  discard();channel.current?.postMessage('logout');
 }
 return <Session.Provider value={{api,state,refresh,login,change,logout}}>{children}</Session.Provider>;
}
