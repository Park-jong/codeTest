// 시뮬레이션 하나를 사이트와 같은 순서(anim 헬퍼 → _common → sim)로 불러 SIMS 객체를 돌려준다
const fs = require('fs'), path = require('path');
module.exports = id => {
  const R = path.join(process.cwd(), 'tools/site');
  const f = path.join(R, 'sims', id + '.js');
  if (!fs.existsSync(f)) throw new Error('시뮬레이션 파일이 없습니다: ' + f);
  const src = ['anim/helpers.js', 'anim/techniques.js', 'sims/_common.js'].map(x => fs.readFileSync(path.join(R, x), 'utf8')).join('\n') + '\n' + fs.readFileSync(f, 'utf8');
  return { file: f, SIMS: new Function('esc', 'techCount', src + '\nreturn SIMS;')(s => String(s), {}) };
};
