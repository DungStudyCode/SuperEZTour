import test from 'node:test';
import assert from 'node:assert/strict';
import { catalogBody, readCatalog } from './catalog-utf8.mjs';

test('KO/VI survives a legacy ASCII pipe and UTF-8 JSON decoding', () => {
  const data = {name:'Eschuri Vũng Bầu Golf', overview:{ko:'붕바우의 노을',vi:'Muốn ngắm hoàng hôn?'},
    gallery:[{alt:'사진 · 푸꾸옥',caption:'Ảnh 42–51 m² 🌴',url:'https://example.org/?x=1&y=2'}]};
  const body = catalogBody(data);
  assert.ok(body.every(b => b < 128));
  assert.deepEqual(readCatalog(body), data);
});

test('reject malformed bytes, replacements, mojibake and lost letters before import', () => {
  assert.throws(() => readCatalog(Buffer.from([34, 0xc3, 34])));
  for (const vi of ['Mu?n ng?m','???? ???','áº¢nh','ëª¨','Safari ? Khám phá','Lỗi�','\ud800']) {
    const data = {rooms:[{gallery:[{vi}]}]};
    assert.throws(() => catalogBody(data), /rooms\.0\.gallery\.0\.vi/);
    assert.throws(() => readCatalog(Buffer.from(JSON.stringify(data))));
  }
});
