// Only invalidation hints travel over SSE. All data reads remain authenticated.
type Listener=()=>void;
const channels=new Map<string,{listeners:Set<Listener>;controller:AbortController}>();
export function subscribeChat(admin:boolean,listener:Listener,thread="" ){
 const key=String(admin)+thread;
 let channel=channels.get(key);
 if(!channel){
  const controller=new AbortController(),listeners=new Set<Listener>();
  channel={listeners,controller};
  channels.set(key,channel);
  const signal=controller.signal;
  let retry=0,fallback=0,delay=1000,flush=0;
  function wake(){
   if(!flush)flush=window.setTimeout(()=>{flush=0;listeners.forEach(fn=>fn())},12);
  }
  async function connect(){
   retry=0;
   if(signal.aborted)return;
   // The server sends a heartbeat every 10 s. Recover half-open connections too.
   const attempt=new AbortController();
   const stop=()=>attempt.abort();
   signal.addEventListener('abort',stop);
   let watchdog=window.setTimeout(stop,15000);
   try{
    const response=await fetch(admin?'/api/v1/admin/chat/stream':'/api/v1/customer/chat',{
     signal:attempt.signal,credentials:'same-origin',cache:'no-store',
     ...(admin?{}:{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'watch'})})
    });
    if(!response.ok||!response.body||!response.headers.get('content-type')?.includes('text/event-stream'))throw Error();
    const reader=response.body.pipeThrough(new TextDecoderStream()).getReader();
    let buffer='';
    while(!signal.aborted){
     const {done,value}=await reader.read();
     if(done)break;
     clearTimeout(watchdog);
     watchdog=window.setTimeout(stop,25000);
     buffer+=value;
     const frames=buffer.split(/\r?\n\r?\n/);
     buffer=frames.pop()||'';
     for(const frame of frames)if(frame.startsWith('data:')){
      clearInterval(fallback);fallback=0;delay=1000;wake();
     }
    }
   }catch{/* Reconnect after a transport error. */}
   finally{clearTimeout(watchdog);signal.removeEventListener('abort',stop);stop()}
   if(signal.aborted)return;
   if(!fallback)fallback=window.setInterval(wake,2000);
   retry=window.setTimeout(connect,delay);
   delay=Math.min(15000,delay*2);
  }
  const online=()=>{wake();if(retry){clearTimeout(retry);retry=0;void connect()}};
  window.addEventListener('online',online);
  document.addEventListener('visibilitychange',wake);
  signal.addEventListener('abort',()=>{
   window.removeEventListener('online',online);
   document.removeEventListener('visibilitychange',wake);
   clearTimeout(retry);clearInterval(fallback);clearTimeout(flush);
  });
  void connect();
 }
 channel.listeners.add(listener);
 listener();
 return ()=>{
  channel.listeners.delete(listener);
  if(!channel.listeners.size){channel.controller.abort();channels.delete(key)}
 };
}
