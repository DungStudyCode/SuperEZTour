import test from 'node:test';
import assert from 'node:assert/strict';
import {
  getDestinationDiscoveryPath,
  getDestinationItineraryPath,
  isSplitExperienceDestination,
  matchesDestinationPathname,
  normalizeDestinationSlug,
  resolveDestinationHashRedirect,
} from './destinationRoutes.config.js';
import { getDestinationNav } from './destinationNav.config.js';

test('normalizes destination aliases and detects split-experience rollout scope', () => {
  assert.equal(normalizeDestinationSlug('da-nang'), 'da-nang');
  assert.equal(normalizeDestinationSlug('danang'), 'da-nang');
  assert.equal(normalizeDestinationSlug('vietnam-danang'), 'da-nang');
  assert.equal(normalizeDestinationSlug('ha-noi'), 'ha-noi');
  assert.equal(normalizeDestinationSlug('hanoi'), 'ha-noi');

  assert.equal(isSplitExperienceDestination('da-nang'), true);
  assert.equal(isSplitExperienceDestination('danang'), true);
  assert.equal(isSplitExperienceDestination('ha-noi'), false);
  assert.equal(isSplitExperienceDestination('phu-quoc'), true);
  assert.equal(getDestinationDiscoveryPath('phuquoc'), '/destinations/phu-quoc');
  assert.equal(getDestinationItineraryPath('phuquoc'), '/destinations/phu-quoc/itinerary');

  assert.equal(getDestinationDiscoveryPath('danang'), '/destinations/da-nang');
  assert.equal(getDestinationItineraryPath('danang'), '/destinations/da-nang/itinerary');
});

test('redirects legacy commerce/itinerary hashes from Discovery to Itinerary', () => {
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#private-packages'),
    '/destinations/da-nang/itinerary#private-packages'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#accommodation'),
    '/destinations/da-nang/itinerary#accommodation'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#itinerary'),
    '/destinations/da-nang/itinerary#itinerary'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#daily-tours'),
    '/destinations/da-nang/itinerary#daily-tours'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#vouchers'),
    '/destinations/da-nang/itinerary#vouchers'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#essentials'),
    '/destinations/da-nang/itinerary#essentials'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#trip-builder'),
    '/destinations/da-nang/itinerary#trip-builder'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'discovery', '#services'),
    '/destinations/da-nang/itinerary#private-packages'
  );
});

test('keeps Discovery hashes on Discovery and redirects reverse/legacy hashes cleanly', () => {
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#discover'), null);
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#climate'), null);
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#nature'), null);
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#attractions'), null);
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#culinary'), null);
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#journal'), '/destinations/da-nang/blog');
  assert.equal(resolveDestinationHashRedirect('da-nang', 'discovery', '#final-cta'), null);

  // Screen 05 #attractions belongs directly on Discovery; itinerary#attractions redirects cleanly to Discovery#attractions
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'itinerary', '#attractions'),
    '/destinations/da-nang#attractions'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'itinerary', '#climate'),
    '/destinations/da-nang#climate'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'itinerary', '#nature'),
    '/destinations/da-nang#nature'
  );
  assert.equal(
    resolveDestinationHashRedirect('da-nang', 'itinerary', '#culinary'),
    '/destinations/da-nang#culinary'
  );
  assert.equal(resolveDestinationHashRedirect('ha-noi', 'discovery', '#attractions'), null);
  assert.equal(resolveDestinationHashRedirect('ha-noi', 'discovery', '#itinerary'), null);
});

test('Da Nang shared navbar uses route-based Khám phá, Khám phá dịch vụ, Blog without Sản phẩm du lịch', () => {
  const nav = getDestinationNav('da-nang');
  assert.deepEqual(
    nav.map((item) => item.id),
    ['discover', 'itinerary', 'journal']
  );
  assert.equal(nav[0].type, 'route');
  assert.equal(nav[0].to, '/destinations/da-nang');
  assert.equal(nav[1].type, 'route');
  assert.equal(nav[1].to, '/destinations/da-nang/itinerary');
  assert.equal(nav[1].labelVi, 'Khám phá dịch vụ');
  assert.equal(nav[1].labelKo, '여행 상품 둘러보기');
  assert.equal(nav[2].type, 'route');
  assert.equal(nav[2].to, '/destinations/da-nang/blog');

  assert.equal(matchesDestinationPathname('/destinations/da-nang/', nav[0].matchPaths), true);
  assert.equal(matchesDestinationPathname('/destinations/da-nang/itinerary', nav[0].matchPaths), false);
  assert.equal(matchesDestinationPathname('/destinations/da-nang/itinerary/', nav[1].matchPaths), true);
  assert.equal(matchesDestinationPathname('/destinations/da-nang/blog', nav[2].matchPaths), true);
  assert.equal(matchesDestinationPathname('/destinations/da-nang/blog/lan-dau-den-da-nang', nav[2].matchPaths), true);
});
