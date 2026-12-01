// ───────── 18109 도깨비불 ─────────
{
  const STR = 'dkswjsgkrp dlfrdjdy', N = STR.length;
  const JAMO = { r: 'ㄱ', R: 'ㄲ', s: 'ㄴ', e: 'ㄷ', E: 'ㄸ', f: 'ㄹ', a: 'ㅁ', q: 'ㅂ', Q: 'ㅃ', t: 'ㅅ', T: 'ㅆ', d: 'ㅇ', w: 'ㅈ', W: 'ㅉ', c: 'ㅊ', z: 'ㅋ', x: 'ㅌ', v: 'ㅍ', g: 'ㅎ', k: 'ㅏ', o: 'ㅐ', i: 'ㅑ', O: 'ㅒ', j: 'ㅓ', p: 'ㅔ', u: 'ㅕ', P: 'ㅖ', h: 'ㅗ', y: 'ㅛ', n: 'ㅜ', b: 'ㅠ', m: 'ㅡ', l: 'ㅣ' };
  const type = c => 'rRsefaqtTdwczxvg'.includes(c) ? 1 : 'koiOjpuPhynbml'.includes(c) ? 2 : 0;
  const PAIRS = ['rt', 'sw', 'sg', 'fr', 'fa', 'fq', 'ft', 'fx', 'fv', 'fg', 'qt'];

  SIMS['Main_18109_도깨비불'] = {
    summary: `한글 두벌식 자판에서 받침 자리에 먼저 붙었던 자음이 다음 모음을 치는 순간 다음 글자의 초성으로 옮겨 가는 것을 도깨비불 현상이라고 합니다. 영문 모드로 친 글쇠 문자열이 주어질 때 도깨비불이 몇 번 일어나는지 셉니다.`,
    idea: `도깨비불은 "모음 + 받침이 될 수 있는 자음 + 모음"을 칠 때 일어납니다. 그리고 "모음 + 겹받침이 되는 두 자음(ㄳ, ㄵ, ㄶ, ㄺ, …) + 모음"일 때도 마지막 자음이 옮겨 가며 한 번 일어납니다. 그래서 글쇠를 자음(받침 가능)/모음/그 외로 나눈 뒤, 길이 3 창과 길이 4 창을 한 칸씩 밀며 두 패턴을 셉니다. ㄸ, ㅃ, ㅉ처럼 받침이 될 수 없는 자음은 자음으로 치지 않습니다.`,
    input: STR,
    output: '4',
    inputNote: `"안전하게 읽어요"를 영문 모드로 친 문자열입니다. 앉→안저, 젆→전하처럼 겹받침에서 두 번, 학→하게, 엉→어요에서 두 번 일어납니다. "읽어"는 ㅇ이 받침에 붙지 못해 도깨비불이 없습니다.`,
    ranges: [[14, 25], [70, 95]],
    legend: [['cur', '도깨비불이 일어나는 창'], ['trybad2', '겹받침이지만 뒤가 모음이 아닌 창'], ['fresh', '모음 글쇠']],
    gen() {
      const t = [...STR].map(type);
      const rec = recorder();
      let count = 0;
      const st = { win: null, ok: false };
      const vars = () => [['count', count]];
      rec.push(14, `글쇠마다 받침이 될 수 있는 자음(1), 모음(2), 그 외(0)로 나눴습니다. 아래 작은 글자가 실제 자모입니다.`, st, vars());
      for (let i = 0; i < N - 2; i++) {
        if (t[i] === 2 && t[i + 1] === 1 && t[i + 2] === 2) {
          count++;
          Object.assign(st, { win: [i, i + 2], ok: true });
          rec.push(17, `${i}~${i + 2}번 "${STR.slice(i, i + 3)}" = ${JAMO[STR[i]]} ${JAMO[STR[i + 1]]} ${JAMO[STR[i + 2]]}: 모음 뒤 ${JAMO[STR[i + 1]]}이 받침에 붙었다가 다음 모음과 함께 초성으로 옮겨 갑니다. count = ${count}.`, st, vars());
        }
      }
      for (let i = 0; i < N - 3; i++) {
        const pair = STR[i + 1] + STR[i + 2];
        if (!PAIRS.includes(pair) || t[i] !== 2) continue;
        const ok = t[i + 3] === 2;
        if (ok) count++;
        Object.assign(st, { win: [i, i + 3], ok });
        rec.push(ok ? 22 : 94, ok
          ? `${i}~${i + 3}번 "${STR.slice(i, i + 4)}": 모음 뒤 ${JAMO[STR[i + 1]]}${JAMO[STR[i + 2]]}이 겹받침이 되었다가, 다음 모음을 치면 ${JAMO[STR[i + 2]]}이 다음 글자로 옮겨 갑니다. count = ${count}.`
          : `${i}~${i + 3}번 "${STR.slice(i, i + 4)}": ${JAMO[STR[i + 1]]}${JAMO[STR[i + 2]]}은 겹받침이지만 그다음 글쇠 ${JAMO[STR[i + 3]]}이 모음이 아니라 받침이 옮겨 가지 않습니다.`, st, vars());
      }
      Object.assign(st, { win: null });
      rec.push(25, `도깨비불은 모두 ${count}번이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 30, X0 = 6, Y = 14;
      let o = '';
      [...STR].forEach((ch, k) => {
        const inWin = s.win && k >= s.win[0] && k <= s.win[1];
        const cls = inWin ? (s.ok ? 'cur' : 'trybad2') : type(ch) === 2 ? 'fresh' : ch === ' ' ? 'blank' : '';
        o += `<g class="ac ${cls}"><rect x="${X0 + k * S + 1.5}" y="${Y}" width="${S - 3}" height="${S + 4}" rx="5"/><text x="${X0 + k * S + S / 2}" y="${Y + S / 2 + 3}" text-anchor="middle" style="font-size:14px">${ch === ' ' ? '␣' : ch}</text></g>`;
        o += `<text class="cn" x="${X0 + k * S + S / 2}" y="${Y + S + 22}" text-anchor="middle">${JAMO[ch] || ''}</text>`;
        o += `<text class="cn" x="${X0 + k * S + S / 2}" y="${Y - 3}" text-anchor="middle" style="font-size:9px">${k}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * S} ${Y + S + 30}" role="img" aria-label="글쇠 문자열">${o}</svg>`;
    },
  };
}
