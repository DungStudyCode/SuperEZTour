/**
 * Super EZ Tour — WEB-PQ-SC05-V3 · Real Geographic Coastline Data for Phu Quoc
 *
 * Source coastline geometry extracted from Wikimedia Commons:
 *   File:PhuQuocMap.svg (Author: 0x44616E68 · License: CC BY-SA 4.0)
 *
 * Notes:
 * - Main island polygons (#0 North + #1 South) share the exact latitude seam at y≈238
 *   and are rendered together with matching fill/stroke so there is zero seam line.
 * - Southern An Thoi archipelago preserves authentic relative island placement
 *   (Hon Thom largest off An Thoi; Hon May Rut Trong & Ngoai to the west;
 *    Hon Gam Ghi south-central; Hon Mong Tay eastern side of the southern cluster).
 * - Map is an editorial geographic explorer (not a marine navigation chart).
 */

export const PHU_QUOC_MAP_VIEWBOX = Object.freeze({
  x: 4,
  y: 30,
  w: 266,
  h: 506,
});

/**
 * Exact Wikimedia vector bounding box for the magnified An Thoi Archipelago Cartographer's Loupe.
 * Preserves 100% authentic relative geography while enlarging tap/hover targets cleanly.
 */
export const AN_THOI_INSET_VIEWBOX = Object.freeze({
  x: 126,
  y: 448,
  w: 118,
  h: 92,
});

export const PHU_QUOC_MAP_ATTRIBUTION = Object.freeze({
  ko: '지형 윤곽: CC BY-SA 4.0 · 0x44616E68 (Wikimedia Commons)',
  vi: 'Đường bờ biển: CC BY-SA 4.0 · 0x44616E68 (Wikimedia Commons)',
  url: 'https://commons.wikimedia.org/wiki/File:PhuQuocMap.svg',
});

export const MAIN_ISLAND_POLYS = Object.freeze([
  "M222.1,85.8L221.8,87.7L223.2,88.9L224.7,90.5L225.6,92.3L226.1,94.2L226.9,96L228.7,98.4L230.5,100.1L232,101.2L233.8,103.1L234.8,104.8L236.6,106.2L237.5,108.9L238.8,110.3L239.6,111.9L240.6,113.5L240,115.5L239.3,117.4L239.1,119.5L239.7,121.9L241.1,124L241.9,126.9L241.4,128.7L239.4,129.1L237.8,130.7L236.9,132.3L236.1,134.5L235.7,136.3L235.4,138.1L235.3,140.1L235.3,142.4L235.5,144.3L236.1,146.1L236.8,148.3L237.7,150.1L237.2,152.6L237.7,154.6L238.2,156.7L238.8,158.4L239.2,160.3L239.9,162.2L240.9,164.5L241.6,166.8L241.9,168.9L241.7,170.7L241.5,173.2L241.1,176.1L240.8,178.1L240.1,180.1L239.4,182.1L238.7,184L237.9,186L238,188.3L237.2,190.4L237.3,192.3L237.1,194.2L237.5,196.1L237.7,198.1L237.8,200L238,201.9L238.6,204.2L239.5,205.9L240,208.2L240.5,210L241.2,211.7L241.9,213.7L242.5,215.7L242.1,217.6L242,220.1L242.3,221.9L242.5,223.7L241.4,226L240.4,228.6L239.7,230.5L239,232.7L238.3,235L238,236.9L237.8,237.7L237.2,240L236.9,241.8L236.5,243.8L235.5,245.4L234.4,247.3L233.6,249.5L232.5,251.1L229.7,254L227.5,254.9L225.5,256.6L223.4,258L222.4,259.6L221.4,261.2L220.9,263.5L219.8,266.3L218.8,268.5L218.1,270.5L217.3,272.7L216.7,274.7L216,277.5L215.5,279.3L215,281.2L214.7,284.3L214,287.4L212.9,291.7L212,294.6L211.3,296.6L210.9,298.5L210.6,300.7L210,302.5L209.5,304.2L207.6,306.2L205.2,307.7L203.5,309.3L201.8,311.7L200.9,313.4L200.1,315.4L199.2,318.4L198.7,321.4L199,323.3L200.3,324.9L202.4,328.6L203.9,329.7L204.2,331.9L204.5,333.7L203.1,335.5L202,337.6L201.2,339.4L200.2,341.1L198.3,341.8L196.5,343.6L195.2,345.8L194.6,348.4L194.4,350.2L194.4,352.4L194.5,354.4L194.8,357.6L193.4,360.1L191.5,362.2L190.1,363.9L188.3,364.7L188.3,366.7L189.7,370L191.4,371.7L193.5,372.5L194.6,374L195.7,372.3L195.9,370.3L198,370.8L199.7,372L201,373.2L202.4,375L204.1,376.1L206.4,376.3L208.3,376.7L210,378.2L209.8,380.3L209.2,382.5L209.6,384.5L208,385.5L205.9,385.9L204.6,387.8L203.5,391L203.1,393.4L203.2,396.4L203.2,399.5L204.7,400.5L206.3,402L205.2,403.8L202.8,403.1L200.8,404.2L199.7,406.3L199,408.5L198.9,410.8L199.9,413.1L201.4,414.8L203.1,417.3L204.2,418.7L205.6,420.2L206.8,421.7L206.9,423.5L208.1,425L209,426.8L210.6,427.9L212.3,427L214.7,427.3L216,428.7L217.5,431.2L217.4,433.1L215.6,433.4L213.6,432.8L211.9,432L211,430.1L209.1,429.2L207.6,427.4L207,425.3L205.1,424.4L203.2,424.9L201.5,426.1L200.1,427.9L199.3,429.5L198.3,427.6L197,426L195.4,424.8L194,423.4L192,422.9L190,422.6L187.9,423.1L185.6,424L184.7,426.3L184.4,428.7L182.8,429.7L180.3,428.8L179.9,426.7L179.7,424.6L180.4,422.8L180,421L179.5,418.6L178.3,416.1L177.9,414.1L177.3,412.4L175.5,410.1L175.1,408.2L175.4,406.3L174.9,404.3L174,401.9L173,399.8L171.4,398.2L169.6,398.7L167.1,398.3L164.7,396.5L164.3,387.9L163.1,379.2L161.6,367.8L159.5,355.6L155.4,335.9L153.2,325.3L151.1,314.2L148.3,301L145.8,288.7L145.2,285.1L143.4,277.1L142.1,272.3L140.1,264.7L139.1,260.4L137.9,256.4L135.6,251.5L135.5,248.5L133.9,247.4L131.9,237.7L132.1,238.5L128.7,228.6L127.7,225.8L125.5,223.1L124.6,220.9L122.9,218.8L120.7,214.5L118.7,214L116.1,211.4L114.5,209.6L112.6,209.3L111.7,207.4L109.1,202L107.4,197.9L105,193.2L103.3,190.2L100.3,187.1L95.5,184.3L93,183.3L91.1,183.4L87.2,184.1L83.8,184.9L81.5,184.9L78.7,184.1L76.3,182.9L74.7,178.9L72.7,176L69.6,173.2L66.2,171.4L64.1,170.6L61.9,169.9L57.8,168.7L56,169.2L54.3,169.9L53,171.5L53.4,173.2L52,171.9L51.3,169.9L49.4,169.1L48.4,167.5L49.3,165.8L48,162.2L47,159.7L45.8,157.3L45,155.6L43.9,152.6L43.5,149.5L42.8,145.8L41.9,142.4L39.1,133.2L36.2,125.9L28.4,121.8L28.4,119.5L29,117.2L31.6,115.3L33.3,111.6L32.1,109.9L31.6,108.1L33.4,107.1L35.8,107.6L38.1,108L39,109.7L41.1,110.5L44,108.8L47.2,109.1L49.5,110.2L51.3,110.5L53.8,110.8L55.8,111.2L58,111.3L62.2,112.4L64.5,113.8L69,112.9L73.6,114.4L75.7,114.5L78.3,115.5L80.1,116.3L84.5,117.8L86.3,118.3L89,119L91,118.9L101.1,122L102.6,123L105.6,123.2L108.9,122.3L112.8,119.3L116.4,115.9L117.8,114.1L119.5,111.1L122.2,105.8L123.9,100.4L125.5,91.3L127.1,86.8L129.6,84.4L134.6,82.7L140.2,82L144,79.8L147,72L148.3,65.8L148.5,61.7L148.6,55.6L149.5,53.6L151.2,51.8L152.4,49.4L154.4,48.5L157,45.5L159.3,44.3L161.5,44.4L165.6,43.4L168.3,42L170.5,43.3L172.4,43.3L174.1,44.5L175.9,45.2L177.7,46.1L179.2,47.4L180.8,50.5L181.8,52L183,54L184.4,56L185.2,57.8L186.3,59.7L187.9,62.4L188.8,64L189.9,65.7L191.1,67.5L193.1,70L194.3,71.6L196.3,73.7L198,75.2L200.1,76.4L202,77L203.9,76.6L204.5,74.8L206.2,74L208.1,74.6L209.8,76.7L211.2,78.4L213.3,80.7L215.3,82.9L217,84.3L219.1,85.4L221.2,85.7Z"
]);

export const NEARBY_NW_ISLET_POLY = "M0,59.8L0.8,59.2L1.6,59.2L2.4,60.3L2.5,61.1L2.9,61.7L3.6,62.3L4.3,62.2L6,62.9L6.8,62.7L7.2,62L8.2,62L9.2,62.3L11.8,62L13,62.2L14.4,61.9L15.5,62.2L16.2,63.1L17.5,64L19.9,64.5L20.3,65.3L20.2,66.1L19.7,67L18.9,67.7L16.7,67.7L14.9,68.1L14.1,68.8L13.7,69.6L13.6,70.4L13.7,71.1L13.2,71.8L12.5,71.6L11.5,70.8L10.5,70.6L9.1,71.1L6.7,72.1L5.3,73.7L4.7,74.4L4.4,75.2L4.1,76.4L4.2,77.1L5.4,78.3L6.6,79.4L7.5,80.8L8.1,82.4L7.9,83.7L7.2,84.9L6.1,85.1L5.4,85.3L3.8,84.7L2.6,83.9L1.4,83.1L1,81.7L0.7,80.4L0,78.7L0,59.8Z";

export const ARCHIPELAGO_POLYS = Object.freeze([
  {
    "polyIdx": 3,
    "cx": 188.4,
    "cy": 479,
    "w": 13.2,
    "h": 25.2,
    "worldId": "hon-thom",
    "d": "M184.2,466.4L185.5,467L186.8,467.9L187.9,467.9L188.6,468.8L189.7,470.2L191,471.7L192.6,474.2L192.6,476.2L191.9,478.5L191,480.3L191.4,481.9L192,483.4L193.5,484.3L194.5,485.2L195,486.2L195,488.3L193.5,489.5L192.5,491.6L191.4,491.1L190.1,491L189.1,490.1L188.3,487.9L187.3,487.1L185.4,486.4L183.3,485.5L182.1,484.8L182.3,483.6L183,482.2L184.2,481.9L184.5,480.5L184.2,478.5L183.6,477.9L182.7,477.5L182.7,476.5L183.7,474.5L183.7,473.2L183.6,471.7L182.5,471L181.8,470.4L181.8,469.1L182.1,466.7L184.2,466.4Z"
  },
  {
    "polyIdx": 4,
    "cx": 190.1,
    "cy": 459.6,
    "w": 11.6,
    "h": 14.2,
    "worldId": null,
    "d": "M184.3,453.1L187,452.5L189.2,453.4L190.4,455.1L192.3,456.9L193.8,458.8L193.4,460.2L193.4,461.5L194.4,463L195.9,465.1L195.9,466.7L194.4,466.4L193.4,464.9L191.4,463.4L190.7,462.4L189.4,462.5L187.9,462.1L187.7,459.9L187.4,458.5L186.3,456.9L185.2,456L184.5,454.8L184.3,453.1Z"
  },
  {
    "polyIdx": 5,
    "cx": 181.6,
    "cy": 441.9,
    "w": 6.9,
    "h": 10.2,
    "worldId": null,
    "d": "M178.8,436.8L179.6,437.4L180.3,437.9L180.7,438.5L181.9,439.4L182.5,440L183.9,441.3L184.9,443.4L184.8,444.3L185.1,444.9L184.4,445.6L183.5,446.4L182.5,446.8L181.5,446.9L181,446.5L180,445.7L178.8,444.2L178.3,443.6L178.5,442.6L178.7,441.7L178.3,440.6L178.2,439.6L178.3,438.5L178.2,437.5L178.8,436.8Z"
  },
  {
    "polyIdx": 7,
    "cx": 200.2,
    "cy": 436.6,
    "w": 6.2,
    "h": 7,
    "worldId": null,
    "d": "M197.1,433.7L197.9,433.7L198.5,434.1L199,434.6L199.7,434.9L200.7,435.4L201.2,435.9L201.8,436.3L202.4,436.9L202.6,437.6L202.9,438.3L202.6,439.1L203,439.8L202.5,439.2L202.2,438.5L201.8,437.9L201,437.4L200.1,436.9L199.4,436.7L198.8,436.1L198.2,435.6L197.9,435L198.1,434.3L197.2,433.9L197.1,433.7Z"
  },
  {
    "polyIdx": 8,
    "cx": 172.3,
    "cy": 510.3,
    "w": 6.1,
    "h": 5.8,
    "worldId": "cum-ba-dao",
    "islandPart": "hon-may-rut-trong",
    "d": "M175.3,513.2L173.2,511.1L171.7,510.7L170.3,510.1L169.2,509.3L170.4,508.3L173.1,507.4L174.5,507.4L175,508.6L175.3,513.2Z"
  },
  {
    "polyIdx": 9,
    "cx": 189.7,
    "cy": 499.9,
    "w": 6.2,
    "h": 5.6,
    "worldId": null,
    "d": "M190.5,497.1L192.8,498.7L192.8,500L191.7,500.8L190.5,501.6L188.5,502.7L187.6,501.3L186.5,500L186.8,498.7L188.9,497.5L190.5,497.1Z"
  },
  {
    "polyIdx": 10,
    "cx": 185.3,
    "cy": 516.3,
    "w": 7,
    "h": 4.5,
    "worldId": "cum-ba-dao",
    "islandPart": "hon-gam-ghi",
    "d": "M182.1,516.9L182,516.2L183.7,515.5L186.5,515.9L188.3,514L188.7,515.2L187.7,515.7L187.4,517L186.9,517.6L186.4,518.5L185.7,517.5L184.7,517L183.8,517.4L182.8,517L182.1,516.9Z"
  },
  {
    "polyIdx": 11,
    "cx": 164.5,
    "cy": 516.9,
    "w": 7.7,
    "h": 3.9,
    "worldId": "cum-ba-dao",
    "islandPart": "hon-may-rut-ngoai",
    "d": "M164.6,518.8L163.3,518.4L162.3,518.7L161.4,518.1L160.6,516L162.1,515.6L163.9,515L165.1,515.1L166.6,515.9L168,515.3L168.3,516.2L167,516.8L167,517.9L165.7,518.5L164.6,518.8Z"
  },
  {
    "polyIdx": 12,
    "cx": 206.3,
    "cy": 443.7,
    "w": 4.9,
    "h": 5.7,
    "worldId": null,
    "d": "M205.1,442.8L205.5,443.5L206.5,444.2L207.1,444.8L207.8,444.8L208.6,444.8L208.6,445.6L208.6,446.4L207.4,446.1L206.8,445.6L206.3,445L205.7,444.7L205.4,444L204.7,442.7L204,441.8L203.9,441.1L204.6,441.4L205.2,442.6L205.1,442.8Z"
  },
  {
    "polyIdx": 13,
    "cx": 193.5,
    "cy": 510.9,
    "w": 4.8,
    "h": 5.4,
    "worldId": "cum-ba-dao",
    "islandPart": "hon-mong-tay",
    "d": "M191.1,508.7L192.2,508.4L192.8,508.9L192.8,510.6L193.4,510L194.6,510L195.8,511.5L195.9,512.2L195.1,512.6L195.1,513.4L194.3,513L193.5,513.1L192,512.5L192.1,511.6L191.2,511.2L191.1,508.7Z"
  },
  {
    "polyIdx": 15,
    "cx": 156.1,
    "cy": 509.1,
    "w": 3.4,
    "h": 3.8,
    "worldId": null,
    "d": "M154.7,509.7L155.9,510.2L156.9,509.5L157,507.3L157.8,508.9L157.6,510.4L156.7,510.9L155.4,511L154.4,510.3L154.7,509.7Z"
  },
  {
    "polyIdx": 16,
    "cx": 192.2,
    "cy": 520,
    "w": 2.5,
    "h": 4.1,
    "worldId": null,
    "d": "M191,521.5L191.7,520.6L191.1,519.7L191.7,518.9L192.1,518.1L193,518L193.4,518.8L193.4,519.8L192.7,520.6L192.1,521.5L191,522L191,521.5Z"
  },
  {
    "polyIdx": 18,
    "cx": 167.3,
    "cy": 524.1,
    "w": 1.9,
    "h": 2.4,
    "worldId": null,
    "d": "M166.4,523.4L167.3,522.9L167.8,523.8L168.3,524.8L167.1,525L166.4,523.4Z"
  }
]);

export const MINOR_ISLETS = Object.freeze([
  {
    "polyIdx": 6,
    "cx": 255.2,
    "cy": 572.4,
    "d": "M254.2,576.5L253.6,575.9L253.2,575.2L253.3,574.2L252.9,573.5L252.5,572.8L252.7,571.8L252.6,570.6L252.9,569.9L253.5,569.4L254.1,568.8L254.7,568.4L255.5,568.1L256.5,568L257.5,568.8L258,569.9L257.7,570.8L257.4,571.7L257.3,572.7L256.9,573.6L256.2,574.1L255.5,575L254.9,575.8L254.2,576.5Z"
  },
  {
    "polyIdx": 14,
    "cx": 210.8,
    "cy": 595.9,
    "d": "M209.7,598.6L209,597.9L208.8,597.1L208.6,596.3L209.5,595.6L210.1,595.1L210.4,594.2L210.4,593.5L211.6,593.4L212.6,594.1L213,595L213,595.7L212.5,596.5L211.7,597L210.8,597.6L210.1,598.2L209.7,598.6Z"
  },
  {
    "polyIdx": 17,
    "cx": 223.4,
    "cy": 84.4,
    "d": "M222.2,85.1L222.7,84.5L222.9,83.5L223.6,83.3L224.6,83.8L225,84.7L224.5,85.4L223.6,85.3L222.9,85.2L222.1,85.2L222.2,85.1Z"
  },
  {
    "polyIdx": 19,
    "cx": 35.3,
    "cy": 156.1,
    "d": "M35.6,156.7L34.7,156.6L34.8,155.7L35.5,155.4L35.8,156.2L35.6,156.7Z"
  },
  {
    "polyIdx": 20,
    "cx": 53.7,
    "cy": 175.5,
    "d": "M53.9,175.1L54.1,175.8L53.3,175.4L53.9,175.1Z"
  }
]);

/**
 * Exact anchor coordinates inside PHU_QUOC_MAP_VIEWBOX for all 8 interactive worlds.
 * Includes label offsets (carefully separated so zero overlapping labels on desktop/mobile)
 * and spatial zoom camera focal scales for Enter / Return transitions.
 */
export const WORLD_MAP_ANCHORS = Object.freeze({
  'bac-dao': Object.freeze({
    id: 'bac-dao',
    group: 'main-island',
    x: 132,
    y: 112,
    labelX: 112,
    labelY: 92,
    labelAlign: 'end',
    zoomScale: 2.35,
    accent: '#2D8A68',
    zoneRect: Object.freeze({ x: 0, y: 20, w: 265, h: 165 }),
  }),
  'trung-tam-tay': Object.freeze({
    id: 'trung-tam-tay',
    group: 'main-island',
    x: 128,
    y: 236,
    labelX: 100,
    labelY: 236,
    labelAlign: 'end',
    zoomScale: 2.45,
    accent: '#E7AD68',
    zoneRect: Object.freeze({ x: 0, y: 185, w: 186, h: 145 }),
  }),
  'dong-dao': Object.freeze({
    id: 'dong-dao',
    group: 'main-island',
    x: 204,
    y: 262,
    labelX: 224,
    labelY: 248,
    labelAlign: 'start',
    zoomScale: 2.45,
    accent: '#59B5AE',
    zoneRect: Object.freeze({ x: 186, y: 185, w: 100, h: 155 }),
  }),
  'nam-dao': Object.freeze({
    id: 'nam-dao',
    group: 'main-island',
    x: 184,
    y: 382,
    labelX: 212,
    labelY: 378,
    labelAlign: 'start',
    zoomScale: 2.65,
    accent: '#D8A25E',
    zoneRect: Object.freeze({ x: 110, y: 330, w: 150, h: 115 }),
  }),
  'hon-thom': Object.freeze({
    id: 'hon-thom',
    group: 'southern-island',
    x: 188.4,
    y: 479,
    labelX: 208,
    labelY: 474,
    insetLabelX: 199,
    insetLabelY: 476,
    insetAlign: 'start',
    labelAlign: 'start',
    zoomScale: 4.1,
    accent: '#E7AD68',
  }),
  'cum-ba-dao': Object.freeze({
    id: 'cum-ba-dao',
    group: 'southern-island',
    x: 179.5,
    y: 513.6,
    labelX: 180,
    labelY: 530,
    insetLabelX: 180,
    insetLabelY: 531,
    insetAlign: 'middle',
    labelAlign: 'middle',
    zoomScale: 4.1,
    accent: '#4CC2B9',
  }),
});

/** Single shared outer boundary encircling ONLY the 3 unified southern islands (Móng Tay, Gầm Ghì, Mây Rút). */
export const THREE_ISLANDS_CLUSTER_BOX = Object.freeze({
  cx: 179.5,
  cy: 513.5,
  rx: 22.5,
  ry: 9.8,
});

/**
 * Illustrated maritime connections between An Thoi harbor and southern islands.
 * - Cable car line: authentic southern tip (An Thoi) -> Hon Thom.
 * - Sea route arcs: editorial island-hopping curves (NOT certified marine lanes).
 */
export const CABLE_CAR_ROUTE = Object.freeze({
  from: Object.freeze({ x: 189, y: 428 }),
  to: Object.freeze({ x: 188.4, y: 467 }),
});

export const SEA_ROUTE_PATHS = Object.freeze([
  'M184,428 Q160,468 168.4,509',
  'M189,428 Q210,470 194,507',
  'M168.4,513.6 Q177,522 185.3,516.3',
  'M185.3,516.3 Q191,515 193.5,510.9',
]);

/**
 * Computes CSS transform (percent origin + translate + scale) that centers the target
 * map anchor cleanly inside the viewport during spatial Enter / Return transitions.
 */
export function computeWorldCameraTransform(worldId, viewBox = PHU_QUOC_MAP_VIEWBOX) {
  const anchor = WORLD_MAP_ANCHORS[worldId];
  if (!anchor) {
    return { originX: 50, originY: 50, scale: 1, tx: 0, ty: 0 };
  }
  const nx = (anchor.x - viewBox.x) / viewBox.w;
  const ny = (anchor.y - viewBox.y) / viewBox.h;
  const scale = anchor.zoomScale || 2.5;
  const tx = (0.5 - nx) * 34;
  const ty = (0.5 - ny) * 34;
  return {
    originX: Number((nx * 100).toFixed(2)),
    originY: Number((ny * 100).toFixed(2)),
    scale,
    tx: Number(tx.toFixed(2)),
    ty: Number(ty.toFixed(2)),
  };
}
