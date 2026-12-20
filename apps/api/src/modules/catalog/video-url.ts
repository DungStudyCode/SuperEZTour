import {ApiError} from '../../shared/errors.ts';

export function canonicalizeVideoUrl(raw:string){
  const url=URL.parse(raw.trim());
  if(!url||url.protocol!=='https:'||url.username||url.password||url.port)throw new ApiError(422,'INVALID_CATALOG_VIDEO');
  if(url.hostname==='youtu.be'){
    const vid=url.pathname.slice(1);
    if(/^[A-Za-z0-9_-]{11}$/.test(vid))return 'https://www.youtube.com/watch?v='+vid;
  }
  if(url.hostname==='www.youtube.com'||url.hostname==='youtube.com'||url.hostname==='m.youtube.com'){
    if(url.pathname==='/watch'){
      const vid=url.searchParams.get('v');
      if(vid&&/^[A-Za-z0-9_-]{11}$/.test(vid))return 'https://www.youtube.com/watch?v='+vid;
    }
    const shorts=url.pathname.match(/^\/shorts\/([A-Za-z0-9_-]{11})$/);
    if(shorts)return 'https://www.youtube.com/watch?v='+shorts[1];
  }
  if(url.hostname==='vimeo.com'||url.hostname==='www.vimeo.com'||url.hostname==='player.vimeo.com'){
    const match=url.pathname.match(/^\/(?:video\/)?([0-9]{6,12})$/);
    if(match)return 'https://vimeo.com/'+match[1];
  }
  throw new ApiError(422,'INVALID_CATALOG_VIDEO');
}
