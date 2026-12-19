import {estimateContext} from '../commerce/displayCurrency.js';
import { useCustomerAccount } from '../customer-account/CustomerAccount';
import { useRef, useState } from 'react';
import { AlertCircle, CheckCircle2, MessageSquare, RefreshCw, Send } from 'lucide-react';
import { submitConsultationAttempt } from '../../services/consultationApiService';

const policy = import.meta.env.VITE_MY_TRIP_SYNTHETIC_POLICY;

export default function TripConsultation({
  trip,
  checks,
  locale,
  tr,
  enabled,
  refresh,
  onOpenGeneralConsultation,
}) {
  const couple=trip.items.length===1&&trip.items[0].configuration?.stayId;
  const customer = useCustomerAccount()?.profile;
  const attempt = useRef(null);
  const busy = useRef(false);
  const [state, setState] = useState(null);

  async function submit(event) {
    event.preventDefault();
    if (!enabled || busy.current || state?.state === 'success') return;
    const form = new FormData(event.currentTarget);
    if (!attempt.current) {
      const adults = couple?2:Number(form.get('adults'));
      const children = couple?0:Number(form.get('children'));
      const departureDate = couple?trip.items[0].configuration.serviceDate:trip.travelWindow?.startDate ?? null;
      const days =
        !couple && departureDate && trip.travelWindow?.endDate
          ? Math.round(
              (Date.parse(trip.travelWindow.endDate) - Date.parse(departureDate)) / 86400000
            ) + 1
          : null;
      attempt.current = {
        customerId: customer?.id ?? 'guest',
        key: crypto.randomUUID(),
        body: JSON.stringify({
          schemaVersion: 2,
          requestId: crypto.randomUUID(),
          destinationId: trip.primaryDestinationId,
          entry: { source: 'my-trip', route: '/my-trip', locale },
          traveler: {
            name: form.get('name'),
            contact: { method: 'email', value: form.get('email') },
          },
          privacy: { policyVersion: policy, accepted: form.get('consent') === 'on' },
          trip: {
            departure: { status: departureDate ? 'exact' : 'undecided', date: departureDate },
            duration: { status: days ? 'fixed' : 'undecided', days },
            guests: { adults, children },
            itineraryId: null,
            preferences: { attractionIds: [], culinaryIds: [] },
            specialRequests: null,
          },
          myTrip: {
            tripId: trip.id,
            destinationIds: trip.destinationIds,
            requestKind: trip.items.length ? 'SERVICES' : 'GENERAL',
            items: trip.items.map((item) => {
              const { result } = checks[item.id];
              return {
                itemId: item.id,
                productId: item.productId,
                categoryId: item.categoryId,
                destinationId: item.destinationId,
                configuration: result.dailyEstimate?{...item.configuration,currency:result.dailyEstimate.currency,
                  estimateToken:result.dailyEstimate.token}:item.configuration,
                quantity: item.quantity,
                observedProductRevision: item.observedProductRevision,
                estimate: result.money
                  ? { ...(result.dailyEstimate?{rateRevision:result.dailyEstimate.rateRevision}:estimateContext(locale,item.productId,item.categoryId==="golf"?item.configuration.packageId:"")), pricingRevision: result.pricingRevision, amount:result.money.amount,currency:result.money.currency }
                  : null,
              };
            }),
          },
        }),
      };
    }
    busy.current = true;
    setState({ state: 'sending' });
    const result = await submitConsultationAttempt(attempt.current, { version: 2 });
    busy.current = false;
    if (['validation', 'rejected', 'unavailable', 'success'].includes(result.state)) {
      attempt.current = null;
    }
    setState(result);
    if (
      result.fields?.some((field) =>
        ['ESTIMATE_CHANGED', 'PRODUCT_CHANGED', 'PRODUCT_UNAVAILABLE'].includes(field.code)
      )
    ) {
      refresh();
    }
  }

  if (!import.meta.env.DEV || !/^synthetic-[a-z0-9-]{1,60}$/.test(policy ?? '')) {
    return (
      <div className="mt-consult-gate">
        {typeof onOpenGeneralConsultation === 'function' && (
          <button
            type="button"
            className="mt-btn-brand-orange mt-btn-full"
            onClick={onOpenGeneralConsultation}
          >
            <MessageSquare size={16} aria-hidden="true" />
            <span>{tr('1:1 맞춤 여행 상담 받기', 'Nhận tư vấn hành trình riêng')}</span>
          </button>
        )}
        <p className="mt-consult-gate__note">
          {tr(
            '여행 초안은 브라우저에 안전하게 보관되며, 상담 요청 시 예약이나 결제가 자동 진행되지 않습니다.',
            'Bản nháp được lưu an toàn trên trình duyệt. Gửi tư vấn không phát sinh giữ chỗ hay thanh toán.'
          )}
        </p>
      </div>
    );
  }

  if (state?.state === 'success') {
    return (
      <div className="mt-consult-receipt" role="status">
        <CheckCircle2 size={20} aria-hidden="true" />
        <div>
          <strong>{tr('상담 요청이 접수되었습니다', 'Đã tiếp nhận yêu cầu tư vấn')}</strong>
          <span>
            {tr('접수 번호', 'Mã tiếp nhận')}: <code>{state.receipt.reference}</code>
          </span>
        </div>
      </div>
    );
  }

  const retry = ['unknown', 'limited'].includes(state?.state);

  return (
    <form className="mt-consult-form" onSubmit={submit}>
      <h3 className="mt-consult-form__title">
        {tr('전담 컨시어지 상담 신청', 'Nhận tư vấn từ chuyên viên')}
      </h3>

      <fieldset className="mt-consult-fieldset" disabled={retry || state?.state === 'sending'}>
        <label className="mt-field">
          <span>{tr('이름 *', 'Họ và tên *')}</span>
          <input name="name" defaultValue={customer?.name ?? ""} required maxLength={100} placeholder={tr('예: 김민준', 'Nguyễn Văn An')} />
        </label>

        <label className="mt-field">
          <span>{tr('이메일 *', 'Email *')}</span>
          <input type="email" name="email" defaultValue={customer?.email ?? ""} required maxLength={254} placeholder="email@example.com" />
        </label>

        {couple?<p>{tr('성인 2명','2 người lớn')}</p>:<div className="mt-consult-grid-2">
          <label className="mt-field">
            <span>{tr('성인 *', 'Người lớn *')}</span>
            <input
              name="adults"
              type="number"
              min="1"
              max="999"
              defaultValue={trip.party?.adults ?? 2}
              required
            />
          </label>
          <label className="mt-field">
            <span>{tr('아동', 'Trẻ em')}</span>
            <input
              name="children"
              type="number"
              min="0"
              max="999"
              defaultValue={trip.party?.childAges?.length ?? 0}
              required
            />
          </label>
        </div>}

        <label className="mt-consult-consent">
          <input type="checkbox" name="consent" required />
          <span>
            {tr(
              '상담을 위한 개인정보 처리에 동의합니다.',
              'Tôi đồng ý xử lý thông tin cá nhân cho mục đích tư vấn.'
            )}
          </span>
        </label>
      </fieldset>

      {!enabled && (
        <p className="mt-consult-hint">
          {tr(
            '주 목적지를 지정하고 모든 서비스의 상태를 확인해 주세요.',
            'Vui lòng chọn điểm đến chính và xác nhận các thay đổi giá (nếu có) trước khi gửi.'
          )}
        </p>
      )}

      <button
        type="submit"
        className="mt-btn-brand-orange mt-btn-full"
        disabled={!enabled || state?.state === 'sending' || state?.state === 'conflict'}
      >
        {state?.state === 'sending' ? (
          <>
            <RefreshCw size={15} className="mt-spin" aria-hidden="true" />
            <span>{tr('전송 중…', 'Đang gửi…')}</span>
          </>
        ) : retry ? (
          <>
            <RefreshCw size={15} aria-hidden="true" />
            <span>{tr('다시 보내기', 'Thử gửi lại')}</span>
          </>
        ) : (
          <>
            <Send size={15} aria-hidden="true" />
            <span>{tr('1:1 맞춤 상담 요청', 'Nhận tư vấn hành trình')}</span>
          </>
        )}
      </button>

      {state && state.state !== 'sending' && (
        <p className="mt-consult-error" role="alert">
          <AlertCircle size={15} aria-hidden="true" />
          <span>
            {tr(
              '요청 상태를 확인해 주세요. 필요 시 다시 시도하실 수 있습니다.',
              'Vui lòng kiểm tra lại thông tin và trạng thái yêu cầu.'
            )}
          </span>
        </p>
      )}
    </form>
  );
}
