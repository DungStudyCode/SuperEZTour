import {useEffect,useRef,useState} from 'react';
import {useQueryClient} from '@tanstack/react-query';
import {
  ChevronDown,
  Expand,
  Film,
  FolderOpen,
  GripVertical,
  Image as ImageIcon,
  Link2,
  Play,
  Plus,
  RefreshCw,
  Star,
  Trash2,
  Upload,
} from 'lucide-react';
import {useLocale} from '../../../app/locale';
import {useSession} from '../../../app/session';
import {Modal} from '../../../ui/components';
import {MediaDetailModal} from '../media/MediaDetailModal';
import {MediaLibraryPicker} from '../media/MediaLibraryPicker';
import {MediaPreview} from '../media/MediaPreview';
import {reorderById} from '../media/MediaSortController';
import type {MediaAsset,MediaImageItem,MediaVideoItem,VideoInputFields} from '../media/types';
import {
  adminMediaUrl,
  IMAGE_ACCEPT,
  parseSafeVideoSource,
  uploadErrorMessage,
  uploadMediaFile,
  VIDEO_ACCEPT,
} from '../media/uploadService';
import sharedCss from '../products.module.css';
import css from './AccommodationMediaWorkspace.module.css';

type FilterTab='all'|'image'|'video';
type PickerState=
  | {kind:'add-gallery'}
  | {kind:'add-video'}
  | {kind:'select-cover';remove?:MediaImageItem}
  | {kind:'replace-image';target:MediaImageItem};

export interface AccommodationMediaWorkspaceProps {
  gallery:MediaImageItem[];
  videos:MediaVideoItem[];
  coverUrl:string|null;
  coverRequired:boolean;
  coverInGallery?:boolean;
  locked:boolean;
  onGalleryChange:(next:MediaImageItem[])=>void;
  onVideosChange:(next:MediaVideoItem[])=>void;
  onSelectCover:(next:{mediaId?:string;assetId?:string;url:string}|null)=>void;
  onAttachAssets:(assets:MediaAsset[])=>void;
  onUploadingChange:(uploading:boolean)=>void;
  onAddVideo:(video:VideoInputFields)=>void;
}

function getYoutubeThumb(url:string):string|null{
  const parsed=parseSafeVideoSource(url);
  if(parsed&&'thumbnailUrl' in parsed&&parsed.thumbnailUrl)return parsed.thumbnailUrl;
  return null;
}

export function AccommodationMediaWorkspace({
  gallery,
  videos,
  coverUrl,
  coverRequired,
  coverInGallery=false,
  locked,
  onGalleryChange,
  onVideosChange,
  onSelectCover,
  onAttachAssets,
  onUploadingChange,
  onAddVideo,
}:AccommodationMediaWorkspaceProps){
  const {t}=useLocale();
  const {api}=useSession();
  const cache=useQueryClient();

  const imageInputRef=useRef<HTMLInputElement|null>(null);
  const videoInputRef=useRef<HTMLInputElement|null>(null);
  const replaceVideoIdRef=useRef<string|null>(null);
  const addMenuRef=useRef<HTMLDivElement|null>(null);

  const [tab,setTab]=useState<FilterTab>('all');
  const [addMenuOpen,setAddMenuOpen]=useState(false);
  const [picker,setPicker]=useState<PickerState|null>(null);
  const [detailImage,setDetailImage]=useState<MediaImageItem|null>(null);
  const [previewTarget,setPreviewTarget]=useState<{url:string;alt:string}|null>(null);
  const [previewVideo,setPreviewVideo]=useState<MediaVideoItem|null>(null);
  const [linkModal,setLinkModal]=useState<{
    mode:'add'|'replace';
    targetId?:string;
    url:string;
    titleVi:string;
    titleKo:string;
  }|null>(null);

  const [uploadingText,setUploadingText]=useState<string|null>(null);
  const [errorText,setErrorText]=useState<string|null>(null);
  const [dragState,setDragState]=useState<{kind:'image'|'video';id:string}|null>(null);
  const [dragOverId,setDragOverId]=useState<string|null>(null);
  const [dropActive,setDropActive]=useState(false);

  useEffect(()=>{
    if(!addMenuOpen)return;
    const onDown=(e:MouseEvent)=>{
      if(addMenuRef.current&&!addMenuRef.current.contains(e.target as Node))setAddMenuOpen(false);
    };
    const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setAddMenuOpen(false);};
    document.addEventListener('mousedown',onDown);
    document.addEventListener('keydown',onKey);
    return ()=>{
      document.removeEventListener('mousedown',onDown);
      document.removeEventListener('keydown',onKey);
    };
  },[addMenuOpen]);

  const totalCount=gallery.length+videos.length;
  const previewImages=gallery.map(img=>({url:img.url,alt:t(img.altVi,img.altKo)}));
  if(coverUrl&&!gallery.some(img=>img.url===coverUrl)){
    previewImages.unshift({url:coverUrl,alt:t('Ảnh đại diện','대표 이미지')});
  }
  const previewIndex=previewImages.findIndex(img=>img.url===previewTarget?.url);

  async function handleImageFiles(files:File[]){
    if(!files.length||locked)return;
    setErrorText(null);
    setUploadingText(t(`Đang tải ${files.length} ảnh…`,`이미지 ${files.length}개 업로드 중…`));
    onUploadingChange(true);
    const uploaded:MediaAsset[]=[];
    try{
      for(const file of files){
        const asset=await uploadMediaFile(api,file,'image');
        uploaded.push(asset);
      }
      if(uploaded.length){
        onAttachAssets(uploaded);
        void cache.invalidateQueries({queryKey:['media-library']});
      }
    }catch(err){
      setErrorText(t(...uploadErrorMessage(err instanceof Error?err.message:undefined)));
    }finally{
      setUploadingText(null);
      onUploadingChange(false);
    }
  }

  async function handleVideoFile(file:File|MediaAsset,replaceId?:string|null){
    if(locked)return;
    setErrorText(null);
    setUploadingText(t('Đang tải video…','동영상 업로드 중…'));
    onUploadingChange(true);
    try{
      const asset=file instanceof File?await uploadMediaFile(api,file,'video'):file;
      void cache.invalidateQueries({queryKey:['media-library']});
      const stem=asset.filename.replace(/\.(mp4|webm)$/i,'').trim().slice(0,180)||'Video';
      if(videos.some(v=>v.assetId===asset.id&&v.id!==replaceId)){
        setErrorText(t('Video này đã có trong cơ sở lưu trú.','이미 추가된 동영상입니다.'));
        return;
      }
      if(replaceId){
        onVideosChange(videos.map(v=>v.id===replaceId?{
          ...v,
          url:'/api/v1/catalog/media/'+asset.id,
          assetId:asset.id,
          filename:asset.filename,
          mime:asset.mime,
          bytes:asset.bytes,
        }:v));
      }else{
        onAddVideo({
          assetId:asset.id,
          url:'/api/v1/catalog/media/'+asset.id,
          titleVi:asset.altVi||stem,
          titleKo:asset.altKo||stem,
          filename:asset.filename,
          mime:asset.mime,
        });
      }
    }catch(err){
      setErrorText(t(...uploadErrorMessage(err instanceof Error?err.message:undefined)));
    }finally{
      setUploadingText(null);
      onUploadingChange(false);
      replaceVideoIdRef.current=null;
    }
  }

  function handleDropFiles(fileList:FileList){
    const files=Array.from(fileList);
    const imgs=files.filter(f=>f.type.startsWith('image/'));
    const vids=files.filter(f=>f.type.startsWith('video/'));
    if(imgs.length)void handleImageFiles(imgs);
    if(vids.length)void handleVideoFile(vids[0]);
  }

  function setCoverFromGallery(item:MediaImageItem){
    if(locked)return;
    const removed=picker?.kind==='select-cover'?picker.remove:undefined;
    if(removed?.url===item.url){
      setErrorText(t('Chọn ảnh đại diện khác trước khi gỡ ảnh này.','이 이미지를 제거하려면 다른 대표 이미지를 선택하세요.'));
      return;
    }
    setErrorText(null);
    if(!coverInGallery&&item.isPendingAttach&&item.assetId)onSelectCover({assetId:item.assetId,url:item.url});
    else onSelectCover({mediaId:item.id,url:item.url});
    if(removed){
      onGalleryChange(gallery.filter(g=>g.id!==removed.id));
      setDetailImage(null);
    }
  }

  function removeImage(item:MediaImageItem){
    if(locked)return;
    if(coverUrl&&item.url===coverUrl){
      if(coverRequired){
        setPicker({kind:'select-cover',remove:item});
        return;
      }
      onSelectCover(null);
    }
    onGalleryChange(gallery.filter(g=>g.id!==item.id));
    if(detailImage?.id===item.id)setDetailImage(null);
  }

  function removeCover(){
    if(locked)return;
    if(coverRequired){
      setPicker({kind:'select-cover'});
      return;
    }
    onSelectCover(null);
  }

  function saveVideoLink(){
    if(!linkModal)return;
    const url=linkModal.url.trim();
    const titleVi=linkModal.titleVi.trim();
    const titleKo=linkModal.titleKo.trim()||titleVi;
    const safe=parseSafeVideoSource(url);
    if(!safe){
      setErrorText(t('Liên kết video không hợp lệ (chỉ hỗ trợ YouTube, Vimeo, MP4/WebM HTTPS).','유효하지 않은 동영상 링크입니다(YouTube, Vimeo, MP4/WebM 지원).'));
      return;
    }
    if(!titleVi){
      setErrorText(t('Vui lòng nhập tiêu đề video.','동영상 제목을 입력하세요.'));
      return;
    }
    setErrorText(null);
    if(linkModal.mode==='replace'&&linkModal.targetId){
      onVideosChange(videos.map(v=>v.id===linkModal.targetId?{...v,url:safe.canonicalUrl,assetId:null,altVi:titleVi,altKo:titleKo}:v));
    }else{
      onAddVideo({url:safe.canonicalUrl,titleVi,titleKo});
    }
    setLinkModal(null);
  }

  const showImages=tab==='all'||tab==='image';
  const showVideos=tab==='all'||tab==='video';

  return (
    <section className={css.container} aria-label={t('Thư viện Media cơ sở lưu trú','숙소 미디어 라이브러리')}>
      {/* Hidden native inputs reusing existing uploadMediaFile service */}
      <input
        ref={imageInputRef}
        type="file"
        accept={IMAGE_ACCEPT}
        multiple
        className={css.hiddenInput}
        onChange={e=>{
          const files=e.target.files?Array.from(e.target.files):[];
          e.target.value='';
          void handleImageFiles(files);
        }}
      />
      <input
        ref={videoInputRef}
        type="file"
        accept={VIDEO_ACCEPT}
        className={css.hiddenInput}
        onChange={e=>{
          const file=e.target.files?.[0];
          e.target.value='';
          if(file)void handleVideoFile(file,replaceVideoIdRef.current);
        }}
      />

      {/* Compact Cover Row (200 x 150) */}
      <div className={css.coverRow}>
        <div className={css.coverBox}>
          {coverUrl?(
            <img src={adminMediaUrl(coverUrl)} alt=""/>
          ):(
            <ImageIcon size={26} aria-hidden="true"/>
          )}
        </div>
        <div className={css.coverInfo}>
          <div className={css.coverTitleRow}>
            <h2>{t('Ảnh đại diện cơ sở lưu trú','숙소 대표 이미지')}</h2>
            <span className={sharedCss.status} data-value={coverUrl?'published':'draft'}>
              {coverUrl?t('Đã thiết lập','설정됨'):t('Chưa có ảnh','미설정')}
            </span>
          </div>
          <p className={css.coverHint}>
            {t(
              'Hiển thị trên thẻ sản phẩm Marketplace và phần đầu trang chi tiết. Tỷ lệ khuyến nghị 4:3, ảnh sáng rõ nét.',
              '마켓플레이스 카드와 상세 페이지 상단에 표시됩니다. 4:3 비율의 선명한 이미지를 권장합니다.',
            )}
          </p>
          <div className={css.coverActions}>
            <button type="button" disabled={locked} onClick={()=>setPicker({kind:'select-cover'})}>
              <RefreshCw size={14}/> {coverUrl?t('Thay đổi','변경'):t('Chọn ảnh đại diện','대표 이미지 선택')}
            </button>
            {coverUrl&&(
              <button type="button" onClick={()=>setPreviewTarget({url:coverUrl,alt:t('Ảnh đại diện','대표 이미지')})}>
                <Expand size={14}/> {t('Xem đầy đủ','전체 보기')}
              </button>
            )}
            {coverUrl&&(
              <button type="button" disabled={locked} onClick={removeCover}>
                <Trash2 size={14}/> {t('Gỡ ảnh','제거')}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Unified Filter Tabs + Add Media Action */}
      <div className={css.toolbar}>
        <div className={css.tabs} role="tablist" aria-label={t('Lọc loại Media','미디어 필터')}>
          <button type="button" className={css.tabBtn} aria-pressed={tab==='all'} onClick={()=>setTab('all')}>
            <span>{t('Tất cả','전체')}</span>
            <span className={css.tabCount}>{totalCount}</span>
          </button>
          <button type="button" className={css.tabBtn} aria-pressed={tab==='image'} onClick={()=>setTab('image')}>
            <span>{t('Hình ảnh','이미지')}</span>
            <span className={css.tabCount}>{gallery.length}</span>
          </button>
          <button type="button" className={css.tabBtn} aria-pressed={tab==='video'} onClick={()=>setTab('video')}>
            <span>{t('Video','동영상')}</span>
            <span className={css.tabCount}>{videos.length}</span>
          </button>
        </div>

        <div className={css.addMenuWrap} ref={addMenuRef}>
          <button
            type="button"
            className={css.addPrimaryBtn}
            disabled={locked}
            aria-expanded={addMenuOpen}
            aria-haspopup="menu"
            onClick={()=>setAddMenuOpen(v=>!v)}
          >
            <Plus size={15}/>
            <span>{t('Thêm media','미디어 추가')}</span>
            <ChevronDown size={14}/>
          </button>
          {addMenuOpen&&(
            <div className={css.addDropdown} role="menu">
              <button type="button" role="menuitem" onClick={()=>{setAddMenuOpen(false);imageInputRef.current?.click();}}>
                <Upload size={14}/> {t('Tải ảnh lên','이미지 업로드')}
              </button>
              <button type="button" role="menuitem" onClick={()=>{setAddMenuOpen(false);replaceVideoIdRef.current=null;videoInputRef.current?.click();}}>
                <Film size={14}/> {t('Tải video lên','동영상 업로드')}
              </button>
              <button type="button" role="menuitem" onClick={()=>{setAddMenuOpen(false);setPicker({kind:'add-video'});}}>
                <Film size={14}/> {t('Chọn video từ thư viện','라이브러리에서 동영상 선택')}
              </button>
              <button type="button" role="menuitem" onClick={()=>{setAddMenuOpen(false);setPicker({kind:'add-gallery'});}}>
                <FolderOpen size={14}/> {t('Chọn từ Thư viện Media','미디어 라이브러리에서 선택')}
              </button>
              <button
                type="button"
                role="menuitem"
                onClick={()=>{
                  setAddMenuOpen(false);
                  setLinkModal({mode:'add',url:'',titleVi:'',titleKo:''});
                }}
              >
                <Link2 size={14}/> {t('Thêm liên kết video','동영상 링크 추가')}
              </button>
            </div>
          )}
        </div>
      </div>

      {uploadingText&&<div className={css.statusBar}>{uploadingText}</div>}
      {errorText&&<div className={css.errorBar}>{errorText}</div>}

      {/* Unified 4-5 Column 4:3 Media Grid */}
      <div className={css.grid}>
        {showImages&&gallery.map(img=>{
          const isCover=Boolean(coverUrl&&img.url===coverUrl);
          return (
            <div
              key={img.id}
              className={css.tile}
              data-drag-over={dragOverId===img.id?'true':undefined}
              draggable={!locked}
              onDragStart={()=>setDragState({kind:'image',id:img.id})}
              onDragOver={e=>{
                if(dragState?.kind==='image'&&dragState.id!==img.id){
                  e.preventDefault();
                  setDragOverId(img.id);
                }
              }}
              onDragLeave={()=>setDragOverId(cur=>cur===img.id?null:cur)}
              onDrop={e=>{
                e.preventDefault();
                if(dragState?.kind==='image'&&dragState.id!==img.id){
                  onGalleryChange(reorderById(gallery,dragState.id,img.id));
                }
                setDragState(null);
                setDragOverId(null);
              }}
              onDragEnd={()=>{setDragState(null);setDragOverId(null);}}
            >
              <button
                type="button"
                className={css.thumbBtn}
                onClick={()=>setDetailImage(img)}
                title={t(img.altVi,img.altKo)}
              >
                <img src={adminMediaUrl(img.url)} alt={t(img.altVi,img.altKo)} loading="lazy"/>
                {isCover&&(
                  <span className={`${css.badgeTopLeft} ${css.badgeCover}`}>
                    <Star size={11} fill="currentColor"/> {t('Đại diện','대표')}
                  </span>
                )}
              </button>
              <div className={css.tileFooter}>
                <span className={css.dragHandle} title={t('Kéo thả để sắp xếp','드래그하여 정렬')}>
                  <GripVertical size={14}/>
                </span>
                <div className={css.tileTools}>
                  {!isCover&&(
                    <button
                      type="button"
                      className={css.tileBtn}
                      disabled={locked}
                      title={t('Đặt làm ảnh đại diện','대표 이미지로 설정')}
                      onClick={()=>setCoverFromGallery(img)}
                    >
                      <Star size={13}/>
                    </button>
                  )}
                  <button
                    type="button"
                    className={css.tileBtn}
                    title={t('Xem trước','미리보기')}
                    onClick={()=>setPreviewTarget({url:img.url,alt:t(img.altVi,img.altKo)})}
                  >
                    <Expand size={13}/>
                  </button>
                  <button
                    type="button"
                    className={css.tileBtn}
                    disabled={locked}
                    title={t('Thay thế ảnh','이미지 교체')}
                    onClick={()=>setPicker({kind:'replace-image',target:img})}
                  >
                    <RefreshCw size={13}/>
                  </button>
                  <button
                    type="button"
                    className={css.tileBtn}
                    data-danger="true"
                    disabled={locked}
                    title={t('Xóa ảnh','삭제')}
                    onClick={()=>removeImage(img)}
                  >
                    <Trash2 size={13}/>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {showVideos&&videos.map(vid=>{
          const ytThumb=getYoutubeThumb(vid.url);
          const isDirect=vid.url.startsWith('/api/v1/catalog/media/')||/\.(mp4|webm)(\?|$)/i.test(vid.url);
          return (
            <div
              key={vid.id}
              className={css.tile}
              data-drag-over={dragOverId===vid.id?'true':undefined}
              draggable={!locked}
              onDragStart={()=>setDragState({kind:'video',id:vid.id})}
              onDragOver={e=>{
                if(dragState?.kind==='video'&&dragState.id!==vid.id){
                  e.preventDefault();
                  setDragOverId(vid.id);
                }
              }}
              onDragLeave={()=>setDragOverId(cur=>cur===vid.id?null:cur)}
              onDrop={e=>{
                e.preventDefault();
                if(dragState?.kind==='video'&&dragState.id!==vid.id){
                  onVideosChange(reorderById(videos,dragState.id,vid.id));
                }
                setDragState(null);
                setDragOverId(null);
              }}
              onDragEnd={()=>{setDragState(null);setDragOverId(null);}}
            >
              <button
                type="button"
                className={css.thumbBtn}
                onClick={()=>setPreviewVideo(vid)}
                title={t(vid.altVi,vid.altKo)}
              >
                {ytThumb?(
                  <img src={ytThumb} alt={t(vid.altVi,vid.altKo)} loading="lazy"/>
                ):isDirect?(
                  <video src={adminMediaUrl(vid.url)} muted playsInline preload="metadata"/>
                ):(
                  <div className={css.videoFallback}><Film size={26}/></div>
                )}
                <span className={css.playOverlay}>
                  <span className={css.playCircle}><Play size={16} fill="currentColor"/></span>
                </span>
                <span className={css.badgeTopLeft}>
                  <Film size={11}/> Video
                </span>
              </button>
              <div className={css.tileFooter}>
                <span className={css.dragHandle} title={t('Kéo thả để sắp xếp','드래그하여 정렬')}>
                  <GripVertical size={14}/>
                </span>
                <div className={css.tileTools}>
                  <button
                    type="button"
                    className={css.tileBtn}
                    title={t('Xem trước video','동영상 미리보기')}
                    onClick={()=>setPreviewVideo(vid)}
                  >
                    <Play size={13}/>
                  </button>
                  <button
                    type="button"
                    className={css.tileBtn}
                    disabled={locked}
                    title={t('Thay thế video','동영상 교체')}
                    onClick={()=>{
                      if(vid.assetId){
                        replaceVideoIdRef.current=vid.id;
                        videoInputRef.current?.click();
                      }else{
                        setLinkModal({mode:'replace',targetId:vid.id,url:vid.url,titleVi:vid.altVi,titleKo:vid.altKo});
                      }
                    }}
                  >
                    <RefreshCw size={13}/>
                  </button>
                  <button
                    type="button"
                    className={css.tileBtn}
                    data-danger="true"
                    disabled={locked}
                    title={t('Xóa video','삭제')}
                    onClick={()=>onVideosChange(videos.filter(v=>v.id!==vid.id))}
                  >
                    <Trash2 size={13}/>
                  </button>
                </div>
              </div>
            </div>
          );
        })}

        {/* Compact In-Grid Add Media Tile (replaces two bulky dropzones) */}
        {!locked&&(
          <button
            type="button"
            className={css.addTile}
            data-drag-active={dropActive?'true':undefined}
            onClick={()=>setAddMenuOpen(true)}
            onDragOver={e=>{
              if(e.dataTransfer.types.includes('Files')){
                e.preventDefault();
                setDropActive(true);
              }
            }}
            onDragLeave={()=>setDropActive(false)}
            onDrop={e=>{
              e.preventDefault();
              setDropActive(false);
              if(e.dataTransfer.files?.length)handleDropFiles(e.dataTransfer.files);
            }}
          >
            <Plus size={20}/>
            <span>{t('Thêm media','미디어 추가')}</span>
            <small>{t('Kéo thả hoặc nhấn chọn','드래그 또는 클릭')}</small>
          </button>
        )}
      </div>

      <p className={css.scopeNote}>
        {t(
          'Media tại đây thuộc tổng quan cơ sở lưu trú. Ảnh riêng từng hạng phòng được quản lý tách biệt tại mục Hạng phòng.',
          '이 미디어는 숙소 전체 갤러리입니다. 객실별 이미지는 객실 유형 모듈에서 별도 관리합니다.',
        )}
      </p>

      {/* Reused MediaLibraryPicker */}
      {picker&&(
        <MediaLibraryPicker
          title={picker.kind==='add-video'?t('Chọn video','동영상 선택'):
            picker.kind==='select-cover'
              ? t('Chọn ảnh đại diện cơ sở lưu trú','숙소 대표 이미지 선택')
              : picker.kind==='replace-image'
                ? t('Thay thế hình ảnh','이미지 교체')
                : t('Chọn ảnh từ Thư viện Media','미디어 라이브러리에서 선택')
          }
          description={t('Chọn tệp trong thư viện hoặc tải tệp mới.','업로드된 이미지를 선택하거나 새 이미지를 올리세요.')}
          mode={picker.kind==='add-gallery'?'multi':'single'}
          kind={picker.kind==='add-video'?'video':'image'}
          galleryItems={picker.kind==='select-cover'?gallery:undefined}
          onUploadingChange={onUploadingChange}
          onChooseGalleryItem={picker.kind==='select-cover'?item=>{setCoverFromGallery(item);setPicker(null);}:undefined}
          onChooseAssets={assets=>{
            if(!assets.length){setPicker(null);return;}
            if(picker.kind==='add-video'){setPicker(null);void handleVideoFile(assets[0]);return}
            if(picker.kind==='select-cover'){
              const first=assets[0];
              if(coverInGallery)onAttachAssets([first]);
              onSelectCover({assetId:first.id,url:'/api/v1/catalog/media/'+first.id});
              if(picker.remove){
                onGalleryChange(gallery.filter(g=>g.id!==picker.remove!.id));
                setDetailImage(null);
              }
            }else if(picker.kind==='replace-image'){
              const first=assets[0];
              const url='/api/v1/catalog/media/'+first.id;
              if(picker.target.url===coverUrl)onSelectCover({
                mediaId:picker.target.isPendingAttach&&!coverInGallery?undefined:picker.target.id,assetId:first.id,url,
              });
              onGalleryChange(gallery.map(g=>g.id===picker.target.id?{
                ...g,
                url,
                assetId:first.id,
                replaceAssetId:first.id,
                filename:first.filename,
                mime:first.mime,
                bytes:first.bytes,
                width:first.width,
                height:first.height,
              }:g));
            }else{
              onAttachAssets(assets);
            }
            setPicker(null);
          }}
          close={()=>setPicker(null)}
        />
      )}

      {/* Reused MediaDetailModal */}
      {detailImage&&(
        <MediaDetailModal
          image={detailImage}
          isCover={Boolean(coverUrl&&detailImage.url===coverUrl)}
          locked={locked}
          onApply={(updated,setAsCover)=>{
            onGalleryChange(gallery.map(g=>g.id===updated.id?updated:g));
            if(setAsCover)setCoverFromGallery(updated);
            setDetailImage(null);
          }}
          onReplaceRequest={img=>{setDetailImage(null);setPicker({kind:'replace-image',target:img});}}
          onRemove={removeImage}
          onPreviewFull={img=>setPreviewTarget({url:img.url,alt:t(img.altVi,img.altKo)})}
          close={()=>setDetailImage(null)}
        />
      )}

      {/* Reused MediaPreview */}
      {previewTarget&&previewIndex>=0&&(
        <MediaPreview
          url={previewTarget.url}
          alt={previewTarget.alt}
          position={{index:previewIndex+1,total:previewImages.length}}
          onStep={delta=>{
            const nextIdx=(previewIndex+delta+previewImages.length)%previewImages.length;
            const next=previewImages[nextIdx];
            if(next)setPreviewTarget(next);
          }}
          close={()=>setPreviewTarget(null)}
        />
      )}

      {/* Video Preview Modal */}
      {previewVideo&&(
        <Modal title={t(previewVideo.altVi,previewVideo.altKo)} description="Video" close={()=>setPreviewVideo(null)}>
          {(()=>{
            const parsed=parseSafeVideoSource(previewVideo.url);
            if(parsed&&(parsed.provider==='youtube'||parsed.provider==='vimeo')){
              return (
                <iframe
                  className={css.videoPreviewFrame}
                  src={parsed.embedUrl}
                  title={t(previewVideo.altVi,previewVideo.altKo)}
                  allow="autoplay; fullscreen; picture-in-picture"
                  allowFullScreen
                />
              );
            }
            return <video className={css.videoPreviewFrame} src={adminMediaUrl(previewVideo.url)} controls playsInline/>;
          })()}
        </Modal>
      )}

      {/* Add / Replace Video Link Modal */}
      {linkModal&&(
        <Modal
          title={linkModal.mode==='replace'?t('Thay thế liên kết video','동영상 링크 교체'):t('Thêm liên kết video','동영상 링크 추가')}
          description={t('Hỗ trợ YouTube, Vimeo hoặc đường dẫn video MP4/WebM HTTPS.','YouTube, Vimeo 또는 HTTPS MP4/WebM 링크를 지원합니다.')}
          close={()=>setLinkModal(null)}
        >
          <div className={css.linkForm}>
            <label>
              {t('Đường dẫn video *','동영상 URL *')}
              <input
                type="url"
                value={linkModal.url}
                placeholder="https://www.youtube.com/watch?v=..."
                onChange={e=>setLinkModal(cur=>cur?{...cur,url:e.target.value}:cur)}
              />
            </label>
            <label>
              {t('Tiêu đề (Tiếng Việt) *','제목 (베트남어) *')}
              <input
                value={linkModal.titleVi}
                onChange={e=>setLinkModal(cur=>cur?{...cur,titleVi:e.target.value}:cur)}
              />
            </label>
            <label>
              {t('Tiêu đề (Tiếng Hàn)','제목 (한국어)')}
              <input
                value={linkModal.titleKo}
                onChange={e=>setLinkModal(cur=>cur?{...cur,titleKo:e.target.value}:cur)}
              />
            </label>
            <div className={sharedCss.dialogActions}>
              <button type="button" onClick={()=>setLinkModal(null)}>{t('Hủy','취소')}</button>
              <button type="button" className="primary" onClick={saveVideoLink}>{t('Lưu video','저장')}</button>
            </div>
          </div>
        </Modal>
      )}
    </section>
  );
}
