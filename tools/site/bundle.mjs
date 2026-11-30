// tools/site/ 아래로 나눠 둔 화면 소스를 한 파일(site/index.html)로 합친다.
// build-site.mjs(사이트 빌드)와 check-sims.mjs(시뮬레이션 검증)가 같이 쓴다.
//
//   index.html          HTML 뼈대. /*__CSS__*/, /*__ANIM__*/, /*__SIMS__*/, /*__APP__*/ 자리에 아래 파일이 들어간다
//   style.css           스타일
//   anim/*.js           그리기 도구 → 기법별 애니메이션 → 재생 플레이어 (ANIM_FILES 순서대로)
//   sims/_common.js     SIMS 객체 선언
//   sims/<풀이 파일 이름>.js   문제별 시뮬레이션 (파일 하나에 SIMS 항목 하나)
//   app.js              라우팅과 화면 (/*__DATA__*/null 자리에 분석 결과 JSON이 들어간다)
import { readFileSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const DIR = dirname(fileURLToPath(import.meta.url));
const read = (...p) => readFileSync(join(DIR, ...p), 'utf8').replace(/\r\n?/g, '\n');

const ANIM_FILES = ['helpers.js', 'techniques.js', 'player.js'];

export const animSource = () => ANIM_FILES.map(f => read('anim', f)).join('\n');

// 시뮬레이션 파일 목록 (_common.js 제외, 이름순)
export const simFiles = () => readdirSync(join(DIR, 'sims')).filter(f => f.endsWith('.js') && f !== '_common.js').sort();

export const simsSource = () => [read('sims', '_common.js'), ...simFiles().map(f => read('sims', f))].join('\n');

export function buildHtml(dataJson) {
  return read('index.html')
    .replace('/*__CSS__*/', () => read('style.css'))
    .replace('/*__ANIM__*/', () => animSource())
    .replace('/*__SIMS__*/', () => simsSource())
    .replace('/*__APP__*/', () => read('app.js').replace('/*__DATA__*/null', () => dataJson));
}
