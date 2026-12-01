const l = (ko, vi) => ({ ko, vi });
export const fields = {
  time: l('희망 시간', 'Giờ mong muốn'),
  pickup: l('픽업 장소', 'Điểm đón'),
  dropoff: l('드롭오프 장소', 'Điểm trả'),
  guests: l('인원', 'Số khách'),
  rooms: l('객실 수', 'Số phòng'),
  checkout: l('체크아웃', 'Ngày trả phòng'),
};

export const categoryDetail = {
  'private-tours': {
    heading: l('일정 및 이동', 'Lịch trình và di chuyển'), fields: ['pickup', 'dropoff'],
  },
  accommodation: {
    heading: l('객실 및 편의시설', 'Hạng phòng và tiện nghi'), fields: ['checkout', 'guests'],
  },
  'private-transport': {
    heading: l('차량 및 이동 범위', 'Phương tiện và phạm vi di chuyển'), fields: ['time', 'pickup', 'dropoff'],
  },
  golf: {
    heading: l('골프 라운드 구성', 'Sân golf và gói chơi'), fields: ['time'],
  },
  'attraction-tickets': {
    heading: l('입장권 이용 안내', 'Quyền lợi và điều kiện vé'), fields: [],
  },
  experiences: {
    heading: l('체험 일정 및 참여 조건', 'Thời lượng và điều kiện tham gia'), fields: ['time'],
  },
  dining: {
    heading: l('식사 구성', 'Thực đơn và gói ăn uống'), fields: ['time'],
  },
  cruises: {
    heading: l('크루즈 및 항로', 'Du thuyền và hành trình'), fields: ['time'],
  },
  'spa-wellness': {
    heading: l('스파 프로그램', 'Liệu trình và thời lượng'), fields: ['time', 'guests'],
  },
  'local-guides': {
    heading: l('가이드 지원 범위', 'Phạm vi hướng dẫn viên'), fields: ['time'],
  },
};
