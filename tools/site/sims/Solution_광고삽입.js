// ───────── 광고 삽입 ─────────
{
  const PLAY = 12, ADV = 4, LOGS = [[1, 6], [3, 9], [5, 11], [7, 10]];
  const T = s => `00:00:${String(s).padStart(2, '0')}`;

  SIMS['Solution_광고삽입'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/72414',
    summary: `동영상 길이, 광고 길이, 시청자들의 재생 구간 기록이 주어질 때, 광고 구간 동안 시청자들의 누적 재생 시간이 가장 큰 광고 시작 시각(같으면 가장 빠른 시각)을 구합니다.`,
    idea: `시간을 초 단위 칸으로 보고, 재생 시작 칸에 +1, 끝 칸에 -1을 적은 뒤 누적합을 내면 칸마다 시청자 수가 나옵니다. 광고 길이만큼의 창을 한 칸씩 밀면서 빠지는 칸을 빼고 들어오는 칸을 더하면 모든 시작 시각의 누적 재생 시간을 한 번씩만 계산하면 됩니다.`,
    call: `new Solution_광고삽입().solution("${T(PLAY)}", "${T(ADV)}", new String[]{${LOGS.map(([a, b]) => `"${T(a)}-${T(b)}"`).join(', ')}})`,
    input: `play_time = "${T(PLAY)}"\nadv_time = "${T(ADV)}"\nlogs = [${LOGS.map(([a, b]) => `"${T(a)}-${T(b)}"`).join(',\n        ')}]`,
    output: T(5),
    inputNote: `동영상 12초, 광고 4초. 재생 기록 4개가 5~10초 부근에서 겹칩니다.`,
    ranges: [[21, 44]],
    legend: [['fresh', '지금 보는 기록 · 칸'], ['cur', '광고 창'], ['path', '지금까지 가장 좋은 창']],
    gen() {
      const count = Array(PLAY + 1).fill(0);
      const st = { count, phase: 'diff', log: -1, win: -1, best: -1, sum: 0, max: 0, out: -1, inn: -1 };
      const rec = recorder();
      const vars = () => [['sum', st.phase === 'slide' || st.phase === 'end' ? st.sum : '-'], ['max', st.phase === 'slide' || st.phase === 'end' ? st.max : '-'], ['start', st.best >= 0 ? st.best : '-']];
      rec.push(22, `0~12초 칸을 만듭니다. count[t]는 t초부터 1초 동안 보고 있던 시청자 수가 됩니다.`, st, vars());
      LOGS.forEach(([a, b], k) => { st.log = k; count[a] += 1; count[b] -= 1; rec.push(25, `${k + 1}번 기록 ${a}~${b}초: count[${a}]에 +1, count[${b}]에 -1을 적습니다.`, st, vars()); });
      st.log = -1;
      for (let i = 1; i <= PLAY; i++) count[i] += count[i - 1];
      st.phase = 'prefix';
      rec.push(28, `앞에서부터 누적합을 내면 칸마다 시청자 수가 됩니다: ${count.join(' ')}.`, st, vars());
      st.phase = 'slide'; st.win = 0; st.sum = count.slice(0, ADV).reduce((x, y) => x + y, 0); st.max = st.sum; st.best = 0;
      rec.push(33, `처음 창(0~${ADV - 1}초)의 합은 ${count.slice(0, ADV).join(' + ')} = ${st.sum}입니다. 일단 이것이 최대입니다.`, st, vars());
      for (let i = 1; i + ADV - 1 <= PLAY; i++) {
        st.win = i; st.out = i - 1; st.inn = i + ADV - 1;
        const prev = st.sum; st.sum = prev - count[i - 1] + count[i + ADV - 1];
        const up = st.sum > st.max;
        if (up) { st.max = st.sum; st.best = i; }
        rec.push(up ? 40 : 37, `시작 ${i}초: ${prev} - ${count[i - 1]}(${i - 1}초) + ${count[i + ADV - 1]}(${i + ADV - 1}초) = ${st.sum}. ${up ? `최대를 넘어서 start = ${i}로 바꿉니다.` : `최대 ${st.max}보다 크지 않아 그대로 둡니다.`}`, st, vars());
      }
      st.phase = 'end'; st.win = st.best; st.out = st.inn = -1;
      rec.push(43, `가장 좋은 시작은 ${st.best}초(누적 ${st.max}초)이고, 반환값 "${T(st.best)}"이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, LX = 54, Y0 = 26, RH = 22;
      let o = '';
      for (let t = 0; t <= PLAY; t++) o += `<text class="cn" x="${LX + t * S + S / 2}" y="16" text-anchor="middle">${t}</text>`;
      LOGS.forEach(([a, b], k) => {
        const y = Y0 + k * RH;
        o += `<text class="cap" x="4" y="${y + 14}" style="font-size:12px">${k + 1}번</text>`;
        o += `<g class="ac ${s.log === k ? 'fresh' : 'vis'}"><rect x="${LX + a * S + 3}" y="${y + 3}" width="${(b - a) * S - 6}" height="${RH - 6}" rx="8"/></g>`;
      });
      const y = Y0 + LOGS.length * RH + 16;
      o += `<text class="cap" x="4" y="${y + 25}">count</text>`;
      const lo = s.win, hi = s.win + ADV - 1;
      for (let t = 0; t <= PLAY; t++) {
        const inWin = s.win >= 0 && t >= lo && t <= hi, inBest = s.best >= 0 && t >= s.best && t < s.best + ADV;
        const cls = s.phase === 'diff' ? (s.log >= 0 && (LOGS[s.log][0] === t || LOGS[s.log][1] === t) ? 'fresh' : '') : s.phase === 'end' ? (inBest ? 'path' : '') : inWin ? 'cur' : inBest ? 'pathsoft' : t === s.out ? 'dead' : '';
        const v = s.count[t];
        o += `<g class="ac ${cls}"><rect x="${LX + t * S + 1.5}" y="${y}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${LX + t * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${s.phase === 'diff' && v > 0 ? '+' + v : v}</text></g>`;
      }
      if (s.win >= 0) o += `<text class="cap" x="${LX + lo * S}" y="${y + S + 22}">${s.phase === 'end' ? '광고 위치' : '광고 창'} ${lo}~${hi + 1}초 · 합 ${s.phase === 'end' ? s.max : s.sum}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${LX + (PLAY + 1) * S + 6} ${y + S + 32}" role="img" aria-label="재생 기록과 시청자 수">${o}</svg>`;
    },
  };
}
