import {useState} from 'react';
import {Calculator,CalendarDays,CircleDollarSign,Info,Layers,Receipt} from 'lucide-react';
import {useLocale} from '../../../../app/locale';
import type {CatalogContent} from '../../drafts';
import type {RoomTypeItem} from '../roomManagerModel';
import {PricingCalendarTab} from './PricingCalendarTab';
import {RatePlanTab} from './RatePlanTab';
import {SurchargeManagerTab,PricingSimulatorTab} from './SurchargeAndSimulatorTabs';
import type {PricingRule,RatePlan,SurchargeRule} from './pricingModel';
import css from './AccommodationPricing.module.css';

type PricingTab='plans'|'calendar'|'surcharges'|'simulator';

export interface AccommodationPricingWorkspaceProps {
  rooms:RoomTypeItem[];
  plans:RatePlan[];
  rules:PricingRule[];
  surcharges:SurchargeRule[];
  policyItems:CatalogContent[];
  initialRoomFilter?:string;
  onPlansChange:(next:RatePlan[])=>void;
  onRulesChange:(next:PricingRule[])=>void;
  onSurchargesChange:(next:SurchargeRule[])=>void;
  onOpenPolicies:()=>void;
}

export function AccommodationPricingWorkspace({
  rooms,
  plans,
  rules,
  surcharges,
  policyItems,
  initialRoomFilter='',
  onPlansChange,
  onRulesChange,
  onSurchargesChange,
  onOpenPolicies,
}:AccommodationPricingWorkspaceProps){
  const {t}=useLocale();
  const [activeTab,setActiveTab]=useState<PricingTab>('plans');

  const tabs:{id:PricingTab;label:string;icon:typeof Layers}[]=[
    {id:'plans',label:t('Gói giá','요금제'),icon:Layers},
    {id:'calendar',label:t('Lịch giá & mùa','요금 캘린더 및 시즌'),icon:CalendarDays},
    {id:'surcharges',label:t('Phụ thu','추가 요금'),icon:Receipt},
    {id:'simulator',label:t('Tính thử giá','요금 시뮬레이터'),icon:Calculator},
  ];

  return (
    <section className={css.panel} aria-label={t('Bảng giá & phụ thu lưu trú','숙소 요금제 및 추가 요금')}>
      <div className={css.topHeader}>
        <h2><CircleDollarSign size={18}/> {t('Bảng giá & phụ thu','요금제 및 추가 요금')}</h2>
        <div className={css.summaryStrip}>
          <span className={css.summaryPill}>
            {t('Hạng phòng','객실 유형')}: <strong>{rooms.length}</strong>
          </span>
          <span className={css.summaryPill}>
            {t('Gói giá','요금제')}: <strong>{plans.length}</strong>
          </span>
          <span className={css.summaryPill}>
            {t('Quy tắc giá','요금 규칙')}: <strong>{rules.length}</strong>
          </span>
        </div>
      </div>

      <div className={css.demoBanner} role="note">
        <Info size={15}/>
        <div>
          <strong>{t('Interactive Prototype — Dữ liệu minh họa','인터랙티브 프로토타입 — 예시 데이터')}:</strong>{' '}
          {t(
            'Toàn bộ thao tác thêm/sửa/xóa gói giá, lịch giá theo tháng, phụ thu và tính thử giá hoạt động trực tiếp bằng trạng thái tạm trong phiên; không ghi dữ liệu minh họa vào Database hay Catalog thật.',
            '요금제, 월간 캘린더, 추가 요금 및 시뮬레이션은 세션 임시 상태로 동작하며 실제 데이터베이스나 카탈로그에 저장되지 않습니다.',
          )}
        </div>
      </div>

      <div className={css.tabBar} role="tablist" aria-label={t('Phân hệ Bảng giá & phụ thu','요금 관리 탭')}>
        {tabs.map(item=>{
          const Icon=item.icon;
          return (
            <button
              key={item.id}
              type="button"
              role="tab"
              className={css.tabBtn}
              aria-selected={activeTab===item.id}
              onClick={()=>setActiveTab(item.id)}
            >
              <Icon size={15}/> {item.label}
            </button>
          );
        })}
      </div>

      {activeTab==='plans'&&(
        <RatePlanTab
          rooms={rooms}
          plans={plans}
          policyItems={policyItems}
          initialRoomFilter={initialRoomFilter}
          onPlansChange={onPlansChange}
          onOpenPolicies={onOpenPolicies}
        />
      )}

      {activeTab==='calendar'&&(
        <PricingCalendarTab
          rooms={rooms}
          plans={plans}
          rules={rules}
          onRulesChange={onRulesChange}
        />
      )}

      {activeTab==='surcharges'&&(
        <SurchargeManagerTab
          rooms={rooms}
          plans={plans}
          surcharges={surcharges}
          onSurchargesChange={onSurchargesChange}
        />
      )}

      {activeTab==='simulator'&&(
        <PricingSimulatorTab
          rooms={rooms}
          plans={plans}
          rules={rules}
          surcharges={surcharges}
        />
      )}
    </section>
  );
}
