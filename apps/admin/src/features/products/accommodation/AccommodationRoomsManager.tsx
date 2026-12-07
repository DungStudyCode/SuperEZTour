import {useEffect,useRef,useState} from 'react';
import {
  BedDouble,
  CircleDollarSign,
  Copy,
  Ellipsis,
  Eye,
  EyeOff,
  Info,
  Maximize2,
  Mountain,
  Pencil,
  Plus,
  Search,
  Star,
  Trash2,
  Users,
} from 'lucide-react';
import {useLocale} from '../../../app/locale';
import {Modal} from '../../../ui/components';
import {adminMediaUrl} from '../MediaLibrary';
import sharedCss from '../products.module.css';
import {RoomEditorDrawer} from './RoomEditorDrawer';
import {BED_TYPES,createEmptyRoom,roomAreaLabel} from './roomManagerModel';
import type {RoomStatus,RoomTypeItem} from './roomManagerModel';
import css from './RoomManager.module.css';

interface AccommodationRoomsManagerProps {
  rooms:RoomTypeItem[];
  locked:boolean;
  onRoomsChange:(next:RoomTypeItem[])=>void;
  onOpenRates:(roomId?:string)=>void;
}

export function AccommodationRoomsManager({
  rooms,
  locked,
  onRoomsChange,
  onOpenRates,
}:AccommodationRoomsManagerProps){
  const {t}=useLocale();
  const [statusFilter,setStatusFilter]=useState<RoomStatus|''>('');
  const [query,setQuery]=useState('');
  const [sort,setSort]=useState<'order'|'name'|'area'>('order');
  const [menuId,setMenuId]=useState<string|null>(null);
  const [editing,setEditing]=useState<{room:RoomTypeItem;isNew:boolean}|null>(null);
  const [deleteTarget,setDeleteTarget]=useState<RoomTypeItem|null>(null);
  const menuRef=useRef<HTMLDivElement|null>(null);

  useEffect(()=>{
    if(!menuId)return;
    const onDown=(e:MouseEvent)=>{
      if(menuRef.current&&!menuRef.current.contains(e.target as Node))setMenuId(null);
    };
    const onKey=(e:KeyboardEvent)=>{if(e.key==='Escape')setMenuId(null);};
    document.addEventListener('mousedown',onDown);
    document.addEventListener('keydown',onKey);
    return ()=>{
      document.removeEventListener('mousedown',onDown);
      document.removeEventListener('keydown',onKey);
    };
  },[menuId]);

  const counts={
    all:rooms.length,
    draft:rooms.filter(r=>r.status==='draft').length,
    visible:rooms.filter(r=>r.status==='visible').length,
    hidden:rooms.filter(r=>r.status==='hidden').length,
  };

  const statusLabel=(s:RoomStatus)=>
    s==='visible'?t('Hiển thị','노출'):s==='hidden'?t('Đã ẩn','숨김'):t('Nháp','초안');

  const statusDataValue=(s:RoomStatus)=>
    s==='visible'?'published':s==='hidden'?'archived':'draft';

  const qNorm=query.trim().toLowerCase();
  const visibleRooms=[...rooms]
    .filter(r=>{
      if(statusFilter&&r.status!==statusFilter)return false;
      if(qNorm){
        const hay=`${r.nameVi} ${r.nameKo} ${r.code}`.toLowerCase();
        if(!hay.includes(qNorm))return false;
      }
      return true;
    })
    .sort((a,b)=>{
      if(sort==='name')return a.nameVi.localeCompare(b.nameVi);
      if(sort==='area')return b.areaSqm-a.areaSqm;
      return a.displayOrder-b.displayOrder;
    });

  const bedSummary=(room:RoomTypeItem)=>room.beds.map(b=>{
    const found=BED_TYPES.find(([id])=>id===b.type);
    return `${b.quantity} ${found?t(found[1],found[2]):b.type}`;
  }).join(' + ');

  const openCreate=()=>{
    const nextOrder=rooms.reduce((m,r)=>Math.max(m,r.displayOrder),0)+1;
    setEditing({room:createEmptyRoom(nextOrder),isNew:true});
  };

  const handleSaveRoom=(saved:RoomTypeItem)=>{
    if(locked)return;
    if(editing?.isNew){
      onRoomsChange([...rooms,saved]);
    }else{
      onRoomsChange(rooms.map(r=>r.id===saved.id?saved:r));
    }
    setEditing(null);
  };

  const duplicateRoom=(source:RoomTypeItem)=>{
    if(locked)return;
    setMenuId(null);
    const nextOrder=rooms.reduce((m,r)=>Math.max(m,r.displayOrder),0)+1;
    const copy:RoomTypeItem={
      ...structuredClone(source),
      id:crypto.randomUUID(),
      code:'',
      nameVi:`${source.nameVi} (Bản sao)`,
      nameKo:`${source.nameKo} (복사본)`,
      status:'draft',
      featured:false,
      displayOrder:nextOrder,
      ratePlanCount:0,
      isDemo:false,
    };
    onRoomsChange([...rooms,copy]);
  };

  const toggleStatus=(room:RoomTypeItem,nextStatus:RoomStatus)=>{
    if(locked)return;
    setMenuId(null);
    onRoomsChange(rooms.map(r=>r.id===room.id?{...r,status:nextStatus}:r));
  };

  const confirmDelete=()=>{
    if(!deleteTarget||locked)return;
    onRoomsChange(rooms.filter(r=>r.id!==deleteTarget.id));
    setDeleteTarget(null);
  };

  return (
    <section className={css.panel} aria-label={t('Quản lý hạng phòng','객실 유형 관리')}>
      <div className={css.header}>
        <div className={css.titleGroup}>
          <h2><BedDouble size={18}/> {t('Hạng phòng','객실 유형')}</h2>
          <span className={css.countPill}>{rooms.length}</span>
        </div>
        <button type="button" className={css.addBtn} disabled={locked} onClick={openCreate}>
          <Plus size={15}/> {t('Thêm hạng phòng','객실 유형 추가')}
        </button>
      </div>

      <div className={css.demoBanner} role="note">
        <Info size={15}/>
        <div>
          <strong>{t('Lưu hạng phòng','객실 유형 저장')}:</strong>{' '}
          {t(
            'Bấm Lưu thay đổi ở đầu hồ sơ để ghi các thay đổi hạng phòng vào Catalog.',
            '숙소 상단의 변경 저장을 눌러 객실 변경 사항을 카탈로그에 저장하세요.',
          )}
        </div>
      </div>

      <div className={css.toolbar}>
        <div className={css.statusTabs} role="tablist" aria-label={t('Lọc trạng thái hạng phòng','객실 상태 필터')}>
          {([
            ['',t('Tất cả','전체'),counts.all],
            ['draft',t('Nháp','초안'),counts.draft],
            ['visible',t('Hiển thị','노출'),counts.visible],
            ['hidden',t('Đã ẩn','숨김'),counts.hidden],
          ] as [RoomStatus|'',string,number][]).map(([val,label,cnt])=>(
            <button
              key={val||'all'}
              type="button"
              className={css.statusTab}
              aria-pressed={statusFilter===val}
              onClick={()=>setStatusFilter(val)}
            >
              <span>{label}</span>
              <span className={css.statusCount}>{cnt}</span>
            </button>
          ))}
        </div>

        <div className={css.searchControls}>
          <div className={css.searchBox}>
            <Search size={14}/>
            <input
              type="search"
              value={query}
              aria-label={t('Tìm theo tên hoặc mã phòng','객실명 또는 코드 검색')}
              placeholder={t('Tìm theo tên hoặc mã phòng…','객실명 또는 코드 검색…')}
              onChange={e=>setQuery(e.target.value)}
            />
          </div>
          <select
            className={css.sortSelect}
            aria-label={t('Sắp xếp hạng phòng','객실 정렬')}
            value={sort}
            onChange={e=>setSort(e.target.value as 'order'|'name'|'area')}
          >
            <option value="order">{t('Thứ tự hiển thị','표시 순서순')}</option>
            <option value="name">{t('Tên A–Z','이름순 A–Z')}</option>
            <option value="area">{t('Diện tích giảm dần','면적 큰 순')}</option>
          </select>
        </div>
      </div>

      {visibleRooms.length===0?(
        <div className={css.emptyState}>
          <BedDouble size={28} color="#8a99b0"/>
          <p>
            {rooms.length===0
              ? t('Chưa có hạng phòng nào cho cơ sở lưu trú này.','이 숙소에 등록된 객실 유형이 아직 없습니다.')
              : t('Không có hạng phòng phù hợp với bộ lọc hiện tại.','현재 필터 조건에 맞는 객실 유형이 없습니다.')}
          </p>
          <button type="button" className={css.addBtn} onClick={openCreate}>
            <Plus size={15}/> {t('Thêm hạng phòng','객실 유형 추가')}
          </button>
        </div>
      ):(
        <div className={css.roomList}>
          {visibleRooms.map(room=>{
            const menuOpen=menuId===room.id;
            const title=t(room.nameVi||room.nameKo,room.nameKo||room.nameVi);
            return (
              <article key={room.id} data-room-id={room.id} className={css.roomCard}>
                <div className={css.roomThumb}>
                  {room.coverUrl?(
                    <img src={adminMediaUrl(room.coverUrl)} alt="" loading="lazy"/>
                  ):(
                    <BedDouble size={22}/>
                  )}
                  {room.featured&&(
                    <span className={css.featuredBadge}>
                      <Star size={10} fill="currentColor"/> {t('Nổi bật','추천')}
                    </span>
                  )}
                </div>

                <div className={css.roomBody}>
                  <div className={css.roomTitleRow}>
                    <button
                      type="button"
                      className={css.roomTitleBtn}
                      onClick={()=>setEditing({room,isNew:false})}
                    >
                      {title}
                    </button>
                    {room.code&&<span className={css.codeChip}>{room.code}</span>}
                    {room.isDemo&&<span className={css.demoChip}>{t('Minh họa','예시')}</span>}
                  </div>
                  <div className={css.specsRow}>
                    <span className={css.specItem}><Maximize2 size={13}/> {roomAreaLabel(room)}</span>
                    <span className={css.specItem}><BedDouble size={13}/> {bedSummary(room)}</span>
                    {(room.viewVi||room.viewKo)&&(
                      <span className={css.specItem}><Mountain size={13}/> {t(room.viewVi||room.viewKo,room.viewKo||room.viewVi)}</span>
                    )}
                    <span className={css.specItem}>
                      <Users size={13}/>
                      {t(
                        `${room.standardAdults}–${room.maxAdults} NL · ${room.maxChildren} TE (tối đa ${room.maxGuests})`,
                        `성인 ${room.standardAdults}–${room.maxAdults} · 아동 ${room.maxChildren} (최대 ${room.maxGuests}인)`,
                      )}
                    </span>
                  </div>
                </div>

                <div className={css.roomRight}>
                  <button
                    type="button"
                    className={css.rateLinkBtn}
                    onClick={()=>onOpenRates(room.id)}
                    title={t('Mở module Bảng giá & phụ thu','요금제 및 추가 요금 모듈 열기')}
                  >
                    <CircleDollarSign size={13}/>
                    <span>{room.ratePlanCount} {t('gói giá','개 요금제')}</span>
                  </button>

                  <span className={sharedCss.status} data-value={statusDataValue(room.status)}>
                    {statusLabel(room.status)}
                  </span>

                  <button
                    type="button"
                    className={css.editBtn}
                    onClick={()=>setEditing({room,isNew:false})}
                  >
                    <Pencil size={13}/> {t('Chỉnh sửa','수정')}
                  </button>

                  <div className={css.menuWrap} ref={menuOpen?menuRef:undefined}>
                    <button
                      type="button"
                      className={css.menuBtn}
                      aria-label={t('Thao tác ','작업 ')+title}
                      aria-expanded={menuOpen}
                      aria-haspopup="menu"
                      onClick={()=>setMenuId(menuOpen?null:room.id)}
                    >
                      <Ellipsis size={16}/>
                    </button>
                    {menuOpen&&(
                      <div className={css.menuDropdown} role="menu">
                        <button type="button" role="menuitem" onClick={()=>{setMenuId(null);setEditing({room,isNew:false});}}>
                          <Pencil size={14}/> {t('Chỉnh sửa','수정')}
                        </button>
                        <button type="button" role="menuitem" onClick={()=>duplicateRoom(room)}>
                          <Copy size={14}/> {t('Nhân bản','복제')}
                        </button>
                        {room.status!=='visible'&&(
                          <button type="button" role="menuitem" onClick={()=>toggleStatus(room,'visible')}>
                            <Eye size={14}/> {t('Chuyển sang Hiển thị','노출로 전환')}
                          </button>
                        )}
                        {room.status!=='hidden'&&(
                          <button type="button" role="menuitem" onClick={()=>toggleStatus(room,'hidden')}>
                            <EyeOff size={14}/> {t('Ẩn hạng phòng','객실 숨김')}
                          </button>
                        )}
                        <button
                          type="button"
                          role="menuitem"
                          className={css.menuDanger}
                          onClick={()=>{setMenuId(null);setDeleteTarget(room);}}
                        >
                          <Trash2 size={14}/> {t('Xóa hạng phòng','객실 삭제')}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {editing&&(
        <RoomEditorDrawer
          initialRoom={editing.room}
          isNew={editing.isNew}
          onSave={handleSaveRoom}
          onClose={()=>setEditing(null)}
        />
      )}

      {deleteTarget&&(
        <Modal
          title={t('Xóa hạng phòng?','객실 유형을 삭제하시겠습니까?')}
          description={t(deleteTarget.nameVi,deleteTarget.nameKo)}
          close={()=>setDeleteTarget(null)}
        >
          <p>{t('Hạng phòng này sẽ bị xóa khi lưu hồ sơ.','숙소를 저장하면 이 객실 유형이 삭제됩니다.')}</p>
          <div className={sharedCss.dialogActions}>
            <button type="button" onClick={()=>setDeleteTarget(null)}>{t('Hủy','취소')}</button>
            <button type="button" className="primary" onClick={confirmDelete}>{t('Xác nhận xóa','삭제 확인')}</button>
          </div>
        </Modal>
      )}
    </section>
  );
}
