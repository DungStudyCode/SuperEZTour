import {useLocale} from '../../../app/locale';
import {BED_TYPES} from './roomManagerModel';
import type {BedConfigItem,Bedroom,BedroomBed} from './roomManagerModel';
import css from './RoomManager.module.css';

interface Props {
  bedrooms:Bedroom[];
  legacyBeds:BedConfigItem[];
  onChange:(bedrooms:Bedroom[])=>void;
}

const newBed=():BedroomBed=>({id:crypto.randomUUID(),type:'king',quantity:1});
const newConfiguration=()=>({id:crypto.randomUUID(),beds:[newBed()]});

export function RoomBedroomEditor({bedrooms,legacyBeds,onChange}:Props){
  const {t}=useLocale();
  const update=(room:Bedroom)=>onChange(bedrooms.map(item=>item.id===room.id?room:item));
  function addBedroom(){
    const beds=bedrooms.length||!legacyBeds.length
      ? [newBed()] : legacyBeds.map(bed=>({...bed,id:crypto.randomUUID()}));
    onChange([...bedrooms,{
      id:crypto.randomUUID(),
      nameVi:'Phòng ngủ '+(bedrooms.length+1),
      nameKo:'침실 '+(bedrooms.length+1),
      configurations:[{id:crypto.randomUUID(),beds}],
    }]);
  }

  return <section className={css.field} aria-label={t('Phòng ngủ','침실')}>
    <div className="actions">
      <strong>{t('Phòng ngủ và cấu hình thay thế','침실 및 대체 침대 구성')}</strong>
      <button type="button" disabled={bedrooms.length>=20} onClick={addBedroom}>
        {t('Thêm phòng ngủ','침실 추가')}
      </button>
    </div>
    <p>{t(
      'Cấu hình đầu tiên của mỗi phòng ngủ là mặc định. Cấu hình sau là lựa chọn thay thế. Để trống danh sách để giữ cấu hình chung hiện có.',
      '각 침실의 첫 구성은 기본이며 이후 구성은 대안입니다. 목록을 비워 두면 기존 공통 구성이 유지됩니다.',
    )}</p>
    {bedrooms.map((room,roomIndex)=><fieldset className={css.field} key={room.id}>
      <legend>{t('Phòng ngủ','침실')} {roomIndex+1}</legend>
      <div className={css.grid2}>
        <label className={css.field}>{t('Tên phòng ngủ (VI)','침실명 (VI)')}
          <input maxLength={160} value={room.nameVi} onChange={e=>update({...room,nameVi:e.target.value})}/>
        </label>
        <label className={css.field}>{t('Tên phòng ngủ (KO)','침실명 (KO)')}
          <input maxLength={160} value={room.nameKo} onChange={e=>update({...room,nameKo:e.target.value})}/>
        </label>
      </div>
      {room.configurations.map((config,index)=>{
        const updateBeds=(beds:BedroomBed[])=>update({...room,configurations:room.configurations.map(
          item=>item.id===config.id?{...item,beds}:item)});
        return <fieldset key={config.id} className={css.field}>
          <legend>{index===0?t('Cấu hình mặc định','기본 구성'):t('Cấu hình thay thế','대체 구성')+' '+index}</legend>
          {config.beds.map((bed,bedIndex)=>{
            const updateBed=(patch:Partial<BedroomBed>)=>updateBeds(config.beds.map(item=>item.id===bed.id?{...item,...patch}:item));
            return <div className={css.bedRow} key={bed.id}>
              <select aria-label={t('Loại giường','침대 유형')+' '+(bedIndex+1)} value={bed.type}
                onChange={e=>updateBed({type:e.target.value as BedroomBed['type']})}>
                {BED_TYPES.map(([id,vi,ko])=><option key={id} value={id}>{t(vi,ko)}</option>)}
                <option value="extra-bed">{t('Giường phụ','엑스트라 베드')}</option>
              </select>
              <input aria-label={t('Số lượng giường','침대 수량')+' '+(bedIndex+1)} type="number" min={1} max={50}
                value={bed.quantity} onChange={e=>updateBed({quantity:Number(e.target.value)})}/>
              <button type="button" disabled={config.beds.length===1}
                onClick={()=>updateBeds(config.beds.filter(item=>item.id!==bed.id))}>{t('Xóa giường','침대 삭제')}</button>
            </div>;
          })}
          <div className="actions">
            <button type="button" disabled={config.beds.length>=20} onClick={()=>updateBeds([...config.beds,newBed()])}>
              {t('Thêm giường','침대 추가')}
            </button>
            {index>0&&<button type="button" onClick={()=>update({
              ...room,configurations:room.configurations.filter(item=>item.id!==config.id),
            })}>{t('Xóa cấu hình','구성 삭제')}</button>}
          </div>
        </fieldset>;
      })}
      <div className="actions">
        <button type="button" disabled={room.configurations.length>=8}
          onClick={()=>update({...room,configurations:[...room.configurations,newConfiguration()]})}>
          {t('Thêm cấu hình thay thế','대체 구성 추가')}
        </button>
        <button type="button" onClick={()=>onChange(bedrooms.filter(item=>item.id!==room.id))}>
          {t('Xóa phòng ngủ','침실 삭제')}
        </button>
      </div>
    </fieldset>)}
  </section>;
}

