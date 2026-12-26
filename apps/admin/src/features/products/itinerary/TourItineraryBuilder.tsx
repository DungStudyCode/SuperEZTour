import {ActivityActions,ActivityToggle,useActivityPanels} from './ActivityControls';
import {nextStart,startsEarlier,activityWindow} from './activityTime';
import {formatClock} from '../../../../../../packages/ui/clock';
import {TimePicker} from '../../../../../../packages/ui/TimePicker';
import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  Copy,
  GripVertical,
  ImagePlus,
  Plus,
  Trash2,
  X,
} from 'lucide-react';
import type { AdminFieldIssue } from '../../../api/client';
import { useLocale } from '../../../app/locale';
import { Modal } from '../../../ui/components';
import type { ItineraryActivity, ItineraryDay, TourItinerary } from '../drafts';
import { MediaLibraryPicker } from '../media/MediaLibraryPicker';
import { reorderById } from '../media/MediaSortController';
import type { MediaAsset, MediaImageItem } from '../media/types';
import { adminMediaUrl } from '../media/uploadService';
import { formatTourDuration, getServiceFormatLabel } from '../tourOverviewModel';
import {
  copyDayContent,
  createEmptyActivity,
  createEmptyDay,
  dayHasContent,
  evaluateDayCompletion,
  evaluateItineraryProgress,
  renumberDays,
  reorderList,
  resolveExpectedDayCount,
  resolveItineraryMode,
  toItineraryImage,
} from './tourItineraryModel';
import css from './TourItineraryBuilder.module.css';

type PickerTarget =
  | { kind: 'day-gallery'; dayIndex: number }
  | { kind: 'activity-image'; dayIndex: number; activityIndex: number };

type Props = {
  value: TourItinerary;
  onChange: (next: TourItinerary) => void;
  serviceFormat: string;
  durationMinutes: string;
  durationNights: string;
  productGallery: MediaImageItem[];
  locked: boolean;
  issues: AdminFieldIssue[];
  onUploadingChange?: (uploading: boolean) => void;
  openClassification: () => void;
};

export function TourItineraryBuilder({
  value,
  onChange,
  serviceFormat,
  durationMinutes,
  durationNights,
  productGallery,
  locked,
  issues,
  onUploadingChange,
  openClassification,
}: Props) {
  const { t, locale } = useLocale();
  const lang = locale === 'ko' ? 'ko' : 'vi';
  const rootRef = useRef<HTMLDivElement>(null);

  const mode = resolveItineraryMode(serviceFormat);
  const expectedDays = resolveExpectedDayCount(serviceFormat, durationMinutes);
  const days = useMemo(() => value.days.length > 0 ? value.days : [createEmptyDay(1)], [value.days]);

  const [selectedDayIndex, setSelectedDayIndex] = useState(0);
  const [pickerTarget, setPickerTarget] = useState<PickerTarget | null>(null);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const [draggedDay,setDraggedDay]=useState<string>();
  const [deleteDayId,setDeleteDayId]=useState<string>();

  const safeDayIndex = Math.min(selectedDayIndex, Math.max(0, days.length - 1));
  const activeDay = days[safeDayIndex];
  const panels=useActivityPanels();
  const expandActivities=panels.expand;
  const activityKeys=activeDay.activities.map(a=>a.id);

  // Auto-expand empty day slots when multi-day duration increases (never auto-deletes populated days!)
  useEffect(() => {
    if (locked || mode !== 'multi-day' || expectedDays === null) return;
    if (value.days.length < expectedDays) {
      const next = [...value.days];
      while (next.length < expectedDays) {
        next.push(createEmptyDay(next.length + 1));
      }
      onChange({ days: renumberDays(next) });
    }
  }, [expectedDays, locked, mode, onChange, value.days]);

  // Jump to the day and focus the field when validation issues arrive
  useEffect(() => {
    const first = issues[0];
    if (!first || locked) return;
    if(first.path.includes('.activities.'))expandActivities();
    const match = /^itinerary\.days\.(\d+)/.exec(first.path);
    if (match) {
      const targetDay = Number(match[1]);
      if (targetDay >= 0 && targetDay < days.length && targetDay !== safeDayIndex) {
        setSelectedDayIndex(targetDay);
      }
    }
    const timer = setTimeout(() => {
      const el = rootRef.current?.querySelector<HTMLElement>(`[data-itinerary-field="${CSS.escape(first.path)}"]`);
      if (el) {
        el.focus({ preventScroll: true });
        el.scrollIntoView({ block: 'center' });
      }
    }, 30);
    return () => clearTimeout(timer);
  }, [issues, locked, days.length, safeDayIndex, expandActivities]);

  const progress = useMemo(() => evaluateItineraryProgress(days), [days]);

  const excessDays = useMemo(() => {
    if (expectedDays === null || days.length <= expectedDays) return [];
    return days.slice(expectedDays);
  }, [days, expectedDays]);

  const excessWithContentCount = useMemo(
    () => excessDays.filter((day) => dayHasContent(day)).length,
    [excessDays]
  );

  const updateDays = (nextDays: ItineraryDay[]) => {
    onChange({ days: renumberDays(nextDays) });
  };

  const updateActiveDay = (updater: (day: ItineraryDay) => ItineraryDay) => {
    updateDays(days.map((day, idx) => (idx === safeDayIndex ? updater(day) : day)));
  };

  const updateActivity = (actIndex: number, patch: Partial<ItineraryActivity>) => {
    updateActiveDay((day) => ({
      ...day,
      activities: day.activities.map((act, idx) => (idx === actIndex ? { ...act, ...patch } : act)),
    }));
  };

  const issueAt = (path: string) => issues.find((i) => i.path === path);
  const issueMessage = (code: string) => {
    if(code==='TOO_LONG')return t('Nội dung vượt quá độ dài cho phép.','입력 길이를 초과했습니다.');
    if(code==='SCHEMA_MISMATCH')return t('Kiểm tra định dạng dữ liệu.','입력 형식을 확인하세요.');
    if(code==='DUPLICATE_ID')return t('Mã bị trùng.','중복된 ID입니다.');
    if (code === 'INVALID_TIME_RANGE') {
      return t('Kiểm tra thứ tự và thời lượng hoạt động.', '활동 시간과 순서를 확인하세요.');
    }
    return t('Vui lòng nhập thông tin này.', '필수 입력 항목입니다.');
  };

  const fieldError = (path: string) => {
    const issue = issueAt(path);
    if (!issue) return null;
    return (
      <span className={css.fieldError} role="alert">
        {issueMessage(issue.code)}
      </span>
    );
  };

  const handleAddDay = () => {
    if (locked || days.length >= 30) return;
    const next = [...days, createEmptyDay(days.length + 1)];
    updateDays(next);
    setSelectedDayIndex(next.length - 1);
  };

  const handleDuplicateDay = () => {
    if (locked || days.length >= 30) return;
    const copy = createEmptyDay(days.length + 1, activeDay);
    const next = [...days.slice(0, safeDayIndex + 1), copy, ...days.slice(safeDayIndex + 1)];
    updateDays(next);
    setSelectedDayIndex(safeDayIndex + 1);
  };

  const handleDeleteDay = (indexToDelete: number) => {
    if (locked || days.length <= 1) return;
    const next = days.filter((_, idx) => idx !== indexToDelete);
    updateDays(next);
    setSelectedDayIndex(Math.max(0, Math.min(safeDayIndex, next.length - 1)));
  };

  const handleTrimEmptyExcessDays = () => {
    if (locked || expectedDays === null) return;
    const next = days.filter((day, idx) => idx < expectedDays || dayHasContent(day));
    updateDays(next);
    setSelectedDayIndex(Math.min(safeDayIndex, Math.max(0, next.length - 1)));
  };

  const handleCopyFromDay = (sourceIndex: number) => {
    if (locked || sourceIndex === safeDayIndex || !days[sourceIndex]) return;
    updateActiveDay((day) => copyDayContent(day, days[sourceIndex]));
  };

  const handleAddActivity = () => {
    if (locked || activeDay.activities.length >= 30) return;
    const last=activeDay.activities.at(-1);
    const activity=createEmptyActivity({startTime:nextStart(activeDay.activities)||null});
    const complete=last?.titleVi.trim()&&last.titleKo.trim()&&(!last.startTime||!last.endTime||last.startTime<last.endTime)
      &&!startsEarlier(activeDay.activities,activeDay.activities.length-1);
    panels.added(activity.id,complete?last?.id:undefined);
    updateActiveDay(day=>({...day,activities:[...day.activities,activity]}));
  };

  const handleDuplicateActivity = (actIndex: number) => {
    if (locked || activeDay.activities.length >= 30) return;
    const source = activeDay.activities[actIndex];
    if (!source) return;
    const copy = createEmptyActivity(source);
    updateActiveDay((day) => ({
      ...day,
      activities: [
        ...day.activities.slice(0, actIndex + 1),
        copy,
        ...day.activities.slice(actIndex + 1),
      ],
    }));
  };

  const handleDeleteActivity = (actIndex: number) => {
    if (locked || !window.confirm(t('Xóa hoạt động này và nội dung đã nhập?', '이 활동과 입력한 내용을 삭제할까요?'))) return;
    updateActiveDay((day) => ({
      ...day,
      activities: day.activities.filter((_, idx) => idx !== actIndex),
    }));
  };

  const handleMoveActivity = (fromIndex: number, toIndex: number) => {
    if (locked) return;
    updateActiveDay((day) => ({
      ...day,
      activities: reorderList(day.activities, fromIndex, toIndex),
    }));
  };

  const handleChooseAssets = (assets: MediaAsset[]) => {
    if (!pickerTarget || !assets.length) return;
    if (pickerTarget.kind === 'day-gallery') {
      const mapped = assets.map((asset) =>
        toItineraryImage({
          assetId: asset.id,
          url: `/api/v1/catalog/media/${asset.id}`,
          filename: asset.filename, altVi: asset.altVi, altKo: asset.altKo,
        })
      );
      updateDays(
        days.map((day, idx) =>
          idx === pickerTarget.dayIndex
            ? { ...day, images: [...day.images, ...mapped].slice(0, 12) }
            : day
        )
      );
    } else {
      const asset = assets[0];
      const mapped = toItineraryImage({
        assetId: asset.id,
        url: `/api/v1/catalog/media/${asset.id}`,
        filename: asset.filename, altVi: asset.altVi, altKo: asset.altKo,
      });
      updateDays(
        days.map((day, idx) =>
          idx === pickerTarget.dayIndex
            ? {
                ...day,
                activities: day.activities.map((act, aIdx) =>
                  aIdx === pickerTarget.activityIndex ? { ...act, image: mapped } : act
                ),
              }
            : day
        )
      );
    }
    setPickerTarget(null);
  };

  const handleChooseGalleryItem = (item: MediaImageItem) => {
    if (!pickerTarget) return;
    const mapped = toItineraryImage({
      assetId: item.assetId ?? null,
      url: item.url,
      altVi: item.altVi,
      altKo: item.altKo,
      filename: item.filename,
    });
    if (pickerTarget.kind === 'day-gallery') {
      updateDays(
        days.map((day, idx) =>
          idx === pickerTarget.dayIndex
            ? { ...day, images: [...day.images, mapped].slice(0, 12) }
            : day
        )
      );
    } else {
      updateDays(
        days.map((day, idx) =>
          idx === pickerTarget.dayIndex
            ? {
                ...day,
                activities: day.activities.map((act, aIdx) =>
                  aIdx === pickerTarget.activityIndex ? { ...act, image: mapped } : act
                ),
              }
            : day
        )
      );
    }
    setPickerTarget(null);
  };

  const durationText =
    formatTourDuration(serviceFormat, durationMinutes, lang, durationNights) ??
    t('Chưa thiết lập thời lượng', '소요 시간 미설정');
  const formatText =
    getServiceFormatLabel(serviceFormat, lang) ??
    t('Tour thiết kế theo yêu cầu', '맞춤 투어');

  const canDeleteActiveDay =
    !locked && days.length > 1 && (mode !== 'day' || safeDayIndex > 0);

  const dayPath = `itinerary.days.${safeDayIndex}`;

  return (
    <div className={css.builder} ref={rootRef}>
      {issues.length>0&&<ul role="alert" className={css.fieldError}>
        {issues.map(({path,code},i)=>{
          const match=/^itinerary\.days\.(\d+)(?:\.activities\.(\d+))?(?:\.(.+))?$/.exec(path);
          const field=match?.[3]||path;
          const labels:Record<string,string>={
            startTime:t('Giờ bắt đầu','시작 시간'),endTime:t('Giờ kết thúc','종료 시간'),
            titleVi:t('Tên VI','베트남어 제목'),titleKo:t('Tên KO','한국어 제목'),
            descriptionVi:t('Mô tả VI','베트남어 설명'),descriptionKo:t('Mô tả KO','한국어 설명'),
            location:t('Địa điểm','장소'),image:t('Ảnh','사진'),overviewVi:t('Tổng quan VI','베트남어 개요'),overviewKo:t('Tổng quan KO','한국어 개요')
          };
          return <li key={i}>
            {match&&t('Ngày ','일차 ')}{match&&Number(match[1])+1}
            {match?.[2]!=null&&t(' · Hoạt động ',' · 활동 ')}{match?.[2]!=null&&Number(match[2])+1}
            {match&&' · '}{labels[field]||field} — {issueMessage(code)}
          </li>;
        })}
      </ul>}
      {/* Thanh tổng quan trên cùng: loại tour, thời lượng & tiến độ */}
      <div className={css.topBar}>
        <div className={css.topMeta}>
          <span className={css.typeBadge}>{formatText}</span>
          <span>
            {t('Thời lượng:', '일정 기간:')} <strong>{durationText}</strong>
          </span>
          <button type="button" className={css.linkBtn} onClick={openClassification}>
            {t('Chỉnh tại Thông tin & phân loại', '정보 및 분류에서 수정')}
          </button>
        </div>

        <div className={css.progressWrap} aria-label={t('Tiến độ hoàn thiện lịch trình', '일정 작성 진행률')}>
          <div className={css.progressTrack}>
            <div className={css.progressFill} style={{ width: `${progress.percent}%` }} />
          </div>
          <span className={css.progressLabel}>
            {t(
              `${progress.completed}/${progress.total} ngày hoàn thiện (${progress.percent}%)`,
              `${progress.completed}/${progress.total}일 완료 (${progress.percent}%)`
            )}
          </span>
        </div>
      </div>

      {/* Cảnh báo không phá hủy khi giảm số ngày trong Thông tin & phân loại */}
      {excessDays.length > 0 && (
        <div className={css.warningBanner} role="alert">
          <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <AlertTriangle size={17} aria-hidden="true" />
            {excessWithContentCount > 0
              ? t(
                  `Thời lượng hiện tại là ${expectedDays} ngày nhưng lịch trình đang có ${days.length} ngày (gồm ${excessWithContentCount} ngày vượt ngưỡng đã có nội dung). Hệ thống không tự xóa; hãy kiểm tra hoặc xóa thủ công các ngày dư.`,
                  `현재 투어 기간은 ${expectedDays}일이지만 일정이 ${days.length}일(초과 ${excessWithContentCount}일에 입력 내용 있음)입니다. 자동 삭제되지 않으므로 초과 일차를 확인해 주세요.`
                )
              : t(
                  `Thời lượng hiện tại là ${expectedDays} ngày nhưng lịch trình đang có ${days.length} ngày.`,
                  `현재 투어 기간은 ${expectedDays}일이지만 일정이 ${days.length}일입니다.`
                )}
          </span>
          {excessDays.some((d) => !dayHasContent(d)) && (
            <button type="button" className={css.smallBtn} disabled={locked} onClick={handleTrimEmptyExcessDays}>
              {t('Gỡ các ngày trống dư', '빈 초과 일차 정리')}
            </button>
          )}
        </div>
      )}

      {/* Bố cục 2 cột: 25% trái / 75% phải */}
      <div className={css.columns}>
        {/* Cột trái (25%) — Danh sách ngày & trạng thái */}
        <aside className={css.dayListPanel} aria-label={t('Danh sách ngày lịch trình', '일차 목록')}>
          <div className={css.dayListHeader}>
            <h3>
              {mode === 'day'
                ? t('Lịch trình theo giờ', '시간대별 일정')
                : t(`Danh sách ngày (${days.length})`, `일차 목록 (${days.length})`)}
            </h3>
          </div>

          <div className={css.dayItems}>
            {days.map((day, idx) => {
              const status = evaluateDayCompletion(day);
              const isExcess = expectedDays !== null && idx >= expectedDays;
              const statusClass =
                status === 'complete'
                  ? css.statusComplete
                  : status === 'partial'
                    ? css.statusPartial
                    : css.statusEmpty;
              const statusLabel =
                status === 'complete'
                  ? t('Hoàn thiện', '완료')
                  : status === 'partial'
                    ? t('Đang nhập', '작성 중')
                    : t('Trống', '비어 있음');
              const displayTitle =
                (lang === 'ko' ? day.titleKo || day.titleVi : day.titleVi || day.titleKo) ||
                t('Chưa có tiêu đề', '제목 미입력');

              return (
                <button
                  key={day.id}
                  type="button"
                  className={css.dayCard}
                  data-active={idx === safeDayIndex}
                  data-excess={isExcess}
                  draggable={!locked&&mode!=='day'}
                  onDragStart={event=>{
                    event.dataTransfer.setData('text/plain',day.id);
                    setDraggedDay(day.id);
                  }}
                  onDragEnd={()=>setDraggedDay(undefined)}
                  onDragOver={event=>{if(draggedDay&&!locked)event.preventDefault();}}
                  onDrop={event=>{
                    if(!draggedDay||locked)return;
                    event.preventDefault();
                    const next=reorderById(days,draggedDay,day.id);
                    updateDays(next);
                    setSelectedDayIndex(next.findIndex(item=>item.id===draggedDay));
                    setDraggedDay(undefined);
                  }}
                  onClick={() => setSelectedDayIndex(idx)}
                >
                  <div className={css.dayCardTop}>
                    <span className={css.dayLabel}>
                      {mode === 'day' && idx===0
                        ? t('Trong ngày', '당일 일정')
                        : t(`Ngày ${idx + 1}`, `${idx + 1}일차`)}
                      {isExcess ? ` · ${t('Dư', '초과')}` : ''}
                    </span>
                    <span className={`${css.statusDot} ${statusClass}`}>{statusLabel}</span>
                  </div>
                  <span className={css.dayTitlePreview}>{displayTitle}</span>
                  <span className={css.dayMetaLine}>
                    {t(`${day.activities.length} hoạt động`, `활동 ${day.activities.length}개`)}
                    {day.images.length > 0 ? ` · ${day.images.length} ${t('ảnh', '장')}` : ''}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Với Tour trong ngày: hiển thị nhanh danh sách khung giờ ở cột trái */}
          {mode === 'day' && activeDay.activities.length > 0 && (
            <div className={css.timeSlotList}>
              {activeDay.activities.map((act, idx) => (
                <div key={act.id} className={css.timeSlotChip}>
                  <strong>{formatClock(act.startTime||'') || `#${idx + 1}`}</strong>
                  <span>
                    {(lang === 'ko' ? act.titleKo || act.titleVi : act.titleVi || act.titleKo) ||
                      t('Hoạt động chưa đặt tên', '제목 없는 활동')}
                  </span>
                </div>
              ))}
            </div>
          )}

          {/* Thao tác thêm/sao chép ngày cho Tour thiết kế theo yêu cầu */}
          {mode !== 'day' && (
            <div className={css.dayListActions}>
              <button
                type="button"
                className={css.smallBtn}
                disabled={locked || days.length >= 30}
                onClick={handleAddDay}
              >
                <Plus size={14} aria-hidden="true" />
                {t('Thêm ngày', '일차 추가')}
              </button>
              <button
                type="button"
                className={css.smallBtn}
                disabled={locked || days.length >= 30}
                onClick={handleDuplicateDay}
              >
                <Copy size={14} aria-hidden="true" />
                {t('Nhân bản ngày đang chọn', '선택 일차 복제')}
              </button>
            </div>
          )}
        </aside>

        {/* Cột phải (75%) — Chỉnh sửa chi tiết ngày đang chọn */}
        <div className={css.editorColumn}>
          {/* Nhóm 1: Thông tin ngày (Tiêu đề VI/KO + Mô tả tổng quan VI/KO) */}
          <section className={css.sectionCard}>
            <div className={css.sectionHeader}>
              <h3>
                {mode === 'day'
                  ? t('Chi tiết lịch trình trong ngày', '당일 일정 상세')
                  : t(`Chi tiết Ngày ${safeDayIndex + 1}`, `${safeDayIndex + 1}일차 상세`)}
              </h3>
              <div className={css.dayHeaderTools}>
                {days.length > 1 && (
                  <select
                    aria-label={t('Sao chép nội dung từ ngày khác', '다른 일차 내용 복사')}
                    className={css.copySelect}
                    disabled={locked}
                    value=""
                    onChange={(e) => {
                      if (e.target.value !== '') handleCopyFromDay(Number(e.target.value));
                    }}
                  >
                    <option value="">{t('Sao chép từ ngày khác…', '다른 일차에서 복사…')}</option>
                    {days.map((d, idx) =>
                      idx === safeDayIndex ? null : (
                        <option key={d.id} value={idx}>
                          {t(`Ngày ${idx + 1}`, `${idx + 1}일차`)}
                          {d.titleVi ? ` — ${d.titleVi.slice(0, 28)}` : ''}
                        </option>
                      )
                    )}
                  </select>
                )}
                {canDeleteActiveDay && (
                  <button
                    type="button"
                    className={`${css.smallBtn} ${css.dangerBtn}`}
                    onClick={() => setDeleteDayId(activeDay.id)}
                  >
                    <Trash2 size={14} aria-hidden="true" />
                    {t('Xóa ngày này', '이 일차 삭제')}
                  </button>
                )}
              </div>
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Tiêu đề ngày (Tiếng Việt)', '일차 제목 (베트남어)')}
                <input
                  maxLength={240}
                  disabled={locked}
                  data-itinerary-field={`${dayPath}.titleVi`}
                  aria-invalid={Boolean(issueAt(`${dayPath}.titleVi`))}
                  placeholder={t('Ví dụ: Đón sân bay Đà Nẵng & nghỉ dưỡng biển', '예: 다낭 도착 및 해변 휴양')}
                  value={activeDay.titleVi}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, titleVi: e.target.value }))}
                />
                {fieldError(`${dayPath}.titleVi`)}
              </label>

              <label className={css.field}>
                {t('Tiêu đề ngày (한국어)', '일차 제목 (한국어)')}
                <input
                  maxLength={240}
                  disabled={locked}
                  data-itinerary-field={`${dayPath}.titleKo`}
                  aria-invalid={Boolean(issueAt(`${dayPath}.titleKo`))}
                  placeholder={t('Ví dụ: 1일차: 다낭 공항 픽업 및 리조트 체크인', '예: 1일차: 다낭 공항 픽업 및 리조트 체크인')}
                  value={activeDay.titleKo}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, titleKo: e.target.value }))}
                />
                {fieldError(`${dayPath}.titleKo`)}
              </label>
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Mô tả tổng quan (Tiếng Việt)', '일차 개요 (베트남어)')}
                <textarea
                  rows={3}
                  maxLength={4000}
                  disabled={locked}
                  placeholder={t('Tóm tắt điểm nhấn và nhịp độ di chuyển trong ngày…', '하루 일정의 핵심 포인트를 입력해 주세요…')}
                  data-itinerary-field={`${dayPath}.overviewVi`} aria-invalid={Boolean(issueAt(`${dayPath}.overviewVi`))} value={activeDay.overviewVi}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, overviewVi: e.target.value }))}
                />
              </label>

              <label className={css.field}>
                {t('Mô tả tổng quan (한국어)', '일차 개요 (한국어)')}
                <textarea
                  rows={3}
                  maxLength={4000}
                  disabled={locked}
                  placeholder={t('하루 일정 요약 (한국어)…', '하루 일정 요약을 입력해 주세요…')}
                  data-itinerary-field={`${dayPath}.overviewKo`} aria-invalid={Boolean(issueAt(`${dayPath}.overviewKo`))} value={activeDay.overviewKo}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, overviewKo: e.target.value }))}
                />
              </label>
            </div>
          </section>

          {/* Nhóm 2: Danh sách hoạt động (kéo thả, thêm/sửa/xóa/sao chép, khung giờ, ảnh) */}
          <section className={css.sectionCard}>
            <div className={css.sectionHeader}>
              <h3>
                {mode === 'day'
                  ? t(`Hoạt động theo khung giờ (${activeDay.activities.length})`, `시간대별 활동 (${activeDay.activities.length})`)
                  : t(`Danh sách hoạt động (${activeDay.activities.length})`, `활동 목록 (${activeDay.activities.length})`)}
              </h3>
              <ActivityActions panels={panels} keys={activityKeys} add={handleAddActivity} disabled={locked||activeDay.activities.length>=30}/>
            </div>

            {activeDay.activities.length === 0 ? (
              <p className={css.emptyHint}>
                {t(
                  'Chưa có hoạt động nào trong ngày này. Nhấn "Thêm hoạt động" để bắt đầu.',
                  '등록된 활동이 없습니다. "활동 추가" 버튼을 눌러 일정을 구성하세요.'
                )}
              </p>
            ) : (
              <div className={css.activityList}>
                {activeDay.activities.map((act, actIdx) => {
                  const limits=activityWindow(activeDay.activities,actIdx);
                  const {startError:outOfOrder,endError:reversed}=limits;
                  const actPath = `${dayPath}.activities.${actIdx}`;
                  return (
                    <article
                      key={act.id}
                      className={css.activityCard}
                      data-drag-over={dragOverIndex === actIdx && dragIndex !== actIdx}
                      draggable={!locked}
                      onDragStart={() => setDragIndex(actIdx)}
                      onDragOver={(e) => {
                        e.preventDefault();
                        if (dragOverIndex !== actIdx) setDragOverIndex(actIdx);
                      }}
                      onDragLeave={() => {
                        if (dragOverIndex === actIdx) setDragOverIndex(null);
                      }}
                      onDrop={(e) => {
                        e.preventDefault();
                        if (dragIndex !== null && dragIndex !== actIdx) {
                          handleMoveActivity(dragIndex, actIdx);
                        }
                        setDragIndex(null);
                        setDragOverIndex(null);
                      }}
                      onDragEnd={() => {
                        setDragIndex(null);
                        setDragOverIndex(null);
                      }}
                    >
                      <div className={css.activityTop}>
                        <div className={css.activityDragGroup}>
                          <span className={css.dragHandle} title={t('Kéo để sắp xếp', '드래그하여 순서 변경')} aria-hidden="true">
                            <GripVertical size={15} />
                          </span>
                          <ActivityToggle panels={panels} itemKey={act.id} index={actIdx} timeError={outOfOrder||reversed}
                            title={(lang==='ko'?act.titleKo:act.titleVi)||act.titleVi||act.titleKo}
                            time={[act.startTime,act.endTime].filter(Boolean).map(x=>formatClock(x!)).join(' – ')}
                            image={act.image?.url?adminMediaUrl(act.image.url):undefined}/>
                        </div>
                        <div className={css.activityActions}>
                          <button
                            type="button"
                            className={css.smallBtn}
                            disabled={locked || actIdx === 0}
                            aria-label={t(`Đưa hoạt động ${actIdx + 1} lên`, `활동 ${actIdx + 1} 위로 이동`)}
                            onClick={() => handleMoveActivity(actIdx, actIdx - 1)}
                          >
                            <ArrowUp size={13} />
                          </button>
                          <button
                            type="button"
                            className={css.smallBtn}
                            disabled={locked || actIdx === activeDay.activities.length - 1}
                            aria-label={t(`Đưa hoạt động ${actIdx + 1} xuống`, `활동 ${actIdx + 1} 아래로 이동`)}
                            onClick={() => handleMoveActivity(actIdx, actIdx + 1)}
                          >
                            <ArrowDown size={13} />
                          </button>
                          <button
                            type="button"
                            className={css.smallBtn}
                            disabled={locked || activeDay.activities.length >= 30}
                            onClick={() => handleDuplicateActivity(actIdx)}
                          >
                            <Copy size={13} aria-hidden="true" />
                            {t('Sao chép', '복제')}
                          </button>
                          <button
                            type="button"
                            className={`${css.smallBtn} ${css.dangerBtn}`}
                            disabled={locked}
                            onClick={() => handleDeleteActivity(actIdx)}
                          >
                            <Trash2 size={13} aria-hidden="true" />
                            {t('Xóa', '삭제')}
                          </button>
                        </div>
                      </div>

                      <div {...panels.body(act.id,handleAddActivity)}>
                      <div className={css.activityTimeRow}>
                        <label className={css.field}>
                          {t('Giờ bắt đầu', '시작 시간')}
                          <TimePicker locale={locale}
                            disabled={locked}
                            data-itinerary-field={`${actPath}.startTime`}
                            allowed={limits.startAllowed} aria-invalid={outOfOrder}
                            value={act.startTime ?? ''}
                            onValueChange={time => updateActivity(actIdx, { startTime: time || null })}
                          />
                          {outOfOrder&&<small role="alert">{t('Giờ bắt đầu phải trước giờ kết thúc và đúng thứ tự lịch trình.','시작 시간은 종료 전이며 일정 순서에 맞아야 합니다.')}</small>}
                        </label>
                        <label className={css.field}>
                          {t('Giờ kết thúc', '종료 시간')}
                          <TimePicker locale={locale}
                            disabled={locked}
                            data-itinerary-field={`${actPath}.endTime`}
                            allowed={limits.endAllowed} aria-invalid={reversed||Boolean(issueAt(`${actPath}.endTime`))}
                            value={act.endTime ?? ''}
                            onValueChange={time => updateActivity(actIdx, { endTime: time || null })}
                          />
                          {reversed?<small role="alert">{t('Giờ kết thúc phải sau giờ bắt đầu và không vượt quá giờ bắt đầu tiếp theo.','종료 시간은 시작 후부터 다음 활동 시작까지입니다.')}</small>:fieldError(`${actPath}.endTime`)}
                        </label>
                        <label className={css.field}>
                          {t('Địa điểm', '장소')}
                          <input
                            maxLength={240}
                            disabled={locked}
                            placeholder={t('Ví dụ: Cầu Vàng — Bà Nà Hills', '예: 바나힐 골든브릿지')}
                            data-itinerary-field={`${actPath}.location`} aria-invalid={Boolean(issueAt(`${actPath}.location`))} value={act.location ?? ''}
                            onChange={(e) => updateActivity(actIdx, { location: e.target.value })}
                          />
                        </label>
                      </div>

                      <div className={css.grid2}>
                        <label className={css.field}>
                          {t('Tên hoạt động (VI)', '활동명 (VI)')}
                          <input
                            maxLength={240}
                            disabled={locked}
                            data-itinerary-field={`${actPath}.titleVi`}
                            aria-invalid={Boolean(issueAt(`${actPath}.titleVi`))}
                            placeholder={t('Ví dụ: Tham quan Cầu Vàng & làng Pháp', '예: 골든브릿지 투어')}
                            value={act.titleVi}
                            onChange={(e) => updateActivity(actIdx, { titleVi: e.target.value })}
                          />
                          {fieldError(`${actPath}.titleVi`)}
                        </label>

                        <label className={css.field}>
                          {t('Tên hoạt động (KO)', '활동명 (KO)')}
                          <input
                            maxLength={240}
                            disabled={locked}
                            data-itinerary-field={`${actPath}.titleKo`}
                            aria-invalid={Boolean(issueAt(`${actPath}.titleKo`))}
                            placeholder={t('Ví dụ: 골든브릿지 및 프랑스 마을 투어', '예: 골든브릿지 및 프랑스 마을 투어')}
                            value={act.titleKo}
                            onChange={(e) => updateActivity(actIdx, { titleKo: e.target.value })}
                          />
                          {fieldError(`${actPath}.titleKo`)}
                        </label>
                      </div>

                      <div className={css.grid2}>
                        <label className={css.field}>
                          {t('Mô tả hoạt động (VI)', '활동 설명 (VI)')}
                          <textarea
                            rows={2}
                            maxLength={4000}
                            disabled={locked}
                            data-itinerary-field={`${actPath}.descriptionVi`} aria-invalid={Boolean(issueAt(`${actPath}.descriptionVi`))} value={act.descriptionVi}
                            onChange={(e) => updateActivity(actIdx, { descriptionVi: e.target.value })}
                          />
                        </label>
                        <label className={css.field}>
                          {t('Mô tả hoạt động (KO)', '활동 설명 (KO)')}
                          <textarea
                            rows={2}
                            maxLength={4000}
                            disabled={locked}
                            data-itinerary-field={`${actPath}.descriptionKo`} aria-invalid={Boolean(issueAt(`${actPath}.descriptionKo`))} value={act.descriptionKo}
                            onChange={(e) => updateActivity(actIdx, { descriptionKo: e.target.value })}
                          />
                        </label>
                      </div>

                      <div className={css.activityMediaRow}>
                        {act.image && (
                          <img
                            className={css.activityThumb}
                            src={adminMediaUrl(act.image.url)}
                            alt={lang === 'ko' ? act.image.altKo : act.image.altVi}
                          />
                        )}
                        <button
                          type="button"
                          className={css.smallBtn}
                          disabled={locked}
                          onClick={() => setPickerTarget({ kind: 'activity-image', dayIndex: safeDayIndex, activityIndex: actIdx })}
                        >
                          <ImagePlus size={14} aria-hidden="true" />
                          {act.image ? t('Đổi ảnh hoạt động', '활동 이미지 변경') : t('Chọn ảnh hoạt động', '활동 이미지 선택')}
                        </button>
                        {act.image && (
                          <button
                            type="button"
                            className={`${css.smallBtn} ${css.dangerBtn}`}
                            disabled={locked}
                            onClick={() => updateActivity(actIdx, { image: null })}
                          >
                            <X size={13} aria-hidden="true" />
                            {t('Gỡ ảnh', '이미지 제거')}
                          </button>
                        )}
                      </div>
                      </div>
                    </article>
                  );
                })}
              </div>
            )}
            <ActivityActions bottom panels={panels} keys={activityKeys} add={handleAddActivity} disabled={locked||activeDay.activities.length>=30}/>
          </section>

          {/* Nhóm 3: Bữa ăn, Lưu trú & Phương tiện di chuyển */}
          <section className={css.sectionCard}>
            <div className={css.sectionHeader}>
              <h3>{t('Bữa ăn, lưu trú & phương tiện', '식사 · 숙박 · 이동 수단')}</h3>
            </div>

            <div className={css.mealGrid}>
              {(
                [
                  ['breakfast', 'breakfastNoteVi', 'breakfastNoteKo', 'Bữa sáng', '조식'],
                  ['lunch', 'lunchNoteVi', 'lunchNoteKo', 'Bữa trưa', '중식'],
                  ['dinner', 'dinnerNoteVi', 'dinnerNoteKo', 'Bữa tối', '석식'],
                ] as const
              ).map(([flagKey, noteViKey, noteKoKey, vi, ko]) => (
                <div key={flagKey} className={css.mealBox}>
                  <label className={css.checkLabel}>
                    <input
                      type="checkbox"
                      disabled={locked}
                      checked={activeDay.meals[flagKey]}
                      onChange={(e) =>
                        updateActiveDay((day) => ({
                          ...day,
                          meals: { ...day.meals, [flagKey]: e.target.checked },
                        }))
                      }
                    />
                    {t(vi, ko)}
                  </label>
                  {activeDay.meals[flagKey] && (
                    <input
                      maxLength={240}
                      disabled={locked}
                      aria-label={t(`Ghi chú ${vi}`, `${ko} 상세`)}
                      placeholder={t('Ghi chú (vd: Buffet resort)…', '상세 (예: 리조트 조식)…')}
                      value={(lang === 'ko' ? activeDay.meals[noteKoKey] : activeDay.meals[noteViKey]) ?? ''}
                      onChange={(e) =>
                        updateActiveDay((day) => ({
                          ...day,
                          meals: {
                            ...day.meals,
                            [lang === 'ko' ? noteKoKey : noteViKey]: e.target.value,
                          },
                        }))
                      }
                    />
                  )}
                </div>
              ))}
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Thông tin lưu trú (VI)', '숙박 정보 (VI)')}
                <input
                  maxLength={240}
                  disabled={locked}
                  placeholder={t('Ví dụ: Resort 5 sao Mỹ Khê (hoặc không lưu trú)', '예: 미케비치 5성급 리조트')}
                  value={activeDay.accommodationVi}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, accommodationVi: e.target.value }))}
                />
              </label>
              <label className={css.field}>
                {t('Thông tin lưu trú (KO)', '숙박 정보 (KO)')}
                <input
                  maxLength={240}
                  disabled={locked}
                  placeholder={t('Ví dụ: 미케비치 5성급 풀빌라', '예: 미케비치 5성급 풀빌라')}
                  value={activeDay.accommodationKo}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, accommodationKo: e.target.value }))}
                />
              </label>
            </div>

            <div className={css.grid2}>
              <label className={css.field}>
                {t('Phương tiện di chuyển (VI)', '이동 수단 (VI)')}
                <input
                  maxLength={240}
                  disabled={locked}
                  placeholder={t('Ví dụ: Xe limousine riêng 9 chỗ + tài xế riêng', '예: 전용 9인승 리무진 차량')}
                  value={activeDay.transportVi}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, transportVi: e.target.value }))}
                />
              </label>
              <label className={css.field}>
                {t('Phương tiện di chuyển (KO)', '이동 수단 (KO)')}
                <input
                  maxLength={240}
                  disabled={locked}
                  placeholder={t('Ví dụ: 전용 리무진 차량 및 기사', '예: 전용 리무진 차량 및 기사')}
                  value={activeDay.transportKo}
                  onChange={(e) => updateActiveDay((day) => ({ ...day, transportKo: e.target.value }))}
                />
              </label>
            </div>
          </section>

          {/* Nhóm 4: Bộ sưu tập hình ảnh trong ngày (tái sử dụng MediaLibraryPicker) */}
          <section className={css.sectionCard}>
            <div className={css.sectionHeader}>
              <h3>{t(`Hình ảnh trong ngày (${activeDay.images.length})`, `일차 이미지 갤러리 (${activeDay.images.length})`)}</h3>
              <button
                type="button"
                className={css.smallBtn}
                disabled={locked || activeDay.images.length >= 12}
                onClick={() => setPickerTarget({ kind: 'day-gallery', dayIndex: safeDayIndex })}
              >
                <ImagePlus size={14} aria-hidden="true" />
                {t('Chọn / tải ảnh từ Thư viện Media', '미디어 라이브러리에서 선택/업로드')}
              </button>
            </div>

            {activeDay.images.length === 0 ? (
              <p className={css.emptyHint}>
                {t('Chưa có ảnh minh họa cho ngày này.', '이 일차에 등록된 이미지가 없습니다.')}
              </p>
            ) : (
              <div className={css.dayGalleryGrid}>
                {activeDay.images.map((img, imgIdx) => (
                  <div key={img.id} className={css.dayGalleryCard}>
                    <img src={adminMediaUrl(img.url)} alt={lang === 'ko' ? img.altKo : img.altVi} loading="lazy" />
                    <button
                      type="button"
                      className={css.dayGalleryRemove}
                      disabled={locked}
                      aria-label={t('Xóa ảnh khỏi ngày này', '일차 이미지 삭제')}
                      onClick={() =>
                        updateActiveDay((day) => ({
                          ...day,
                          images: day.images.filter((_, idx) => idx !== imgIdx),
                        }))
                      }
                    >
                      <X size={13} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>

      {/* Tái sử dụng MediaLibraryPicker hiện có cho cả ảnh hoạt động và bộ sưu tập trong ngày */}
      {deleteDayId&&<Modal title={t('Xóa ngày này?','이 일차를 삭제할까요?')}
        description={t('Nội dung và hoạt động của ngày này sẽ được xóa khi lưu.','저장할 때 이 일차의 내용과 활동이 삭제됩니다.')}
        close={()=>setDeleteDayId(undefined)}>
        <div className="actions">
          <button type="button" onClick={()=>setDeleteDayId(undefined)}>{t('Hủy','취소')}</button>
          <button type="button" className="danger" onClick={()=>{
            const index=days.findIndex(day=>day.id===deleteDayId);
            if(index>=0)handleDeleteDay(index);
            setDeleteDayId(undefined);
          }}>{t('Xóa ngày','일차 삭제')}</button>
        </div>
      </Modal>}
      {pickerTarget && (
        <MediaLibraryPicker
          title={
            pickerTarget.kind === 'day-gallery'
              ? t('Chọn ảnh cho ngày trong lịch trình', '일차 갤러리 이미지 선택')
              : t('Chọn ảnh cho hoạt động', '활동 이미지 선택')
          }
          description={t(
            'Chọn ảnh từ bộ sưu tập sản phẩm, Thư viện Media hoặc tải ảnh mới lên.',
            '상품 갤러리, 미디어 라이브러리에서 선택하거나 새 이미지를 업로드하세요.'
          )}
          mode={pickerTarget.kind === 'day-gallery' ? 'multi' : 'single'}
          kind="image"
          galleryItems={productGallery}
          onChooseAssets={handleChooseAssets}
          onChooseGalleryItem={handleChooseGalleryItem}
          onUploadingChange={onUploadingChange}
          close={() => setPickerTarget(null)}
        />
      )}
    </div>
  );
}
