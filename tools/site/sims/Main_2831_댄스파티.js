// ───────── 2831 댄스 파티 ─────────
{
  const MEN = [1700, -1800, 1600, -2000, 1800], WOMEN = [-1550, 2100, -1850, 1900, -1750], N = MEN.length;

  SIMS['Main_2831_댄스파티'] = {
    summary: `남자 N명, 여자 N명의 키가 주어집니다. 양수면 자기보다 큰 상대를, 음수면 자기보다 작은 상대를 원하는 사람이고 키는 절댓값입니다. 서로 원하는 조건이 맞는 남녀만 짝이 될 때, 만들 수 있는 짝의 최대 수를 구합니다.`,
    idea: `짝이 될 수 있는 경우는 "작은 상대를 원하는 남자 + 큰 상대를 원하는 여자"(남자가 더 큼)와 "큰 상대를 원하는 남자 + 작은 상대를 원하는 여자"(여자가 더 큼) 두 가지뿐입니다. 두 배열을 정렬한 뒤 남자는 앞에서부터(작은 상대를 원하는 큰 남자 먼저), 여자는 뒤에서부터(큰 상대를 원하는 큰 여자 먼저) 보며, 조건이 맞으면 짝을 짓고 안 맞으면 앞으로도 쓸모없는 쪽을 건너뜁니다.`,
    input: `${N}\n${MEN.join(' ')}\n${WOMEN.join(' ')}`,
    output: '3',
    inputNote: `다섯 명씩입니다. 너무 큰 여자, 짝이 될 유형이 남지 않은 남자, 너무 작은 여자를 한 번씩 건너뛰는 경우가 모두 나옵니다.`,
    ranges: [[27, 56]],
    legend: [['cur', '지금 보는 남자 (i)'], ['fresh', '지금 보는 여자 (j)'], ['path', '짝이 된 사람'], ['dead', '건너뛴 사람']],
    gen() {
      const m = MEN.slice().sort((a, b) => a - b), w = WOMEN.slice().sort((a, b) => a - b);
      const st = { m, w, i: -1, j: -1, mState: Array(N).fill(''), wState: Array(N).fill(''), pairs: [] };
      const rec = recorder();
      let count = 0, i = 0, j = N - 1;
      const vars = () => [['i', st.i < 0 ? '-' : st.i], ['j', st.j < 0 ? '-' : st.j], ['count', count]];
      const H = v => Math.abs(v), want = v => v > 0 ? '큰 상대' : '작은 상대';
      rec.push(29, `두 배열을 정렬합니다. 남자는 앞쪽에 작은 상대를 원하는 사람이 큰 순서로, 여자는 뒤쪽에 큰 상대를 원하는 사람이 큰 순서로 옵니다. i = 0, j = ${N - 1}에서 시작합니다.`, st, vars());
      const snap = () => { st.i = i; st.j = j; st.mState = st.mState.slice(); st.wState = st.wState.slice(); st.pairs = st.pairs.slice(); };
      while (i < N && j >= 0) {
        st.i = i; st.j = j;
        const who = `남자 ${H(m[i])}(${want(m[i])})와 여자 ${H(w[j])}(${want(w[j])})`;
        if (m[i] < 0) {
          if (-m[i] <= w[j]) { st.wState[j] = 'dead'; rec.push(36, `${who}: 여자가 남자보다 커서 맞지 않습니다. 뒤의 남자들은 더 작으니 이 여자는 건너뜁니다(j--).`, st, vars()); j--; snap(); continue; }
          if (w[j] < 0) { st.mState[i] = 'dead'; rec.push(40, `${who}: 둘 다 작은 상대를 원합니다. 큰 상대를 원하는 여자가 더 남지 않았으니 이 남자는 건너뜁니다(i++).`, st, vars()); i++; snap(); continue; }
          count++; st.mState[i] = st.wState[j] = 'path'; st.pairs.push([i, j]);
          rec.push(43, `${who}: 남자가 더 크고 서로 원하는 유형이라 짝이 됩니다.`, st, vars());
        } else {
          if (w[j] > 0 || -w[j] <= m[i]) { st.wState[j] = 'dead'; rec.push(47, w[j] > 0 ? `${who}: 둘 다 큰 상대를 원해 맞지 않으니 이 여자는 건너뜁니다.` : `${who}: 여자가 남자보다 크지 않습니다. 뒤의 남자들은 더 크니 이 여자는 건너뜁니다(j--).`, st, vars()); j--; snap(); continue; }
          count++; st.mState[i] = st.wState[j] = 'path'; st.pairs.push([i, j]);
          rec.push(50, `${who}: 여자가 더 크고 서로 원하는 유형이라 짝이 됩니다.`, st, vars());
        }
        i++; j--; snap();
      }
      st.i = st.j = -1;
      rec.push(55, `포인터가 끝에 닿았습니다. 짝 ${count}쌍이 최대이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 74, X0 = 60, Y1 = 30, Y2 = 150, CH = 40;
      let o = `<text class="cap" x="4" y="${Y1 + 25}" style="font-size:13px">남자</text><text class="cap" x="4" y="${Y2 + 25}" style="font-size:13px">여자</text>`;
      s.pairs.forEach(([a, b]) => { o += `<line x1="${X0 + a * S + S / 2}" y1="${Y1 + CH}" x2="${X0 + b * S + S / 2}" y2="${Y2}" stroke="var(--hi)" stroke-width="2.5"/>`; });
      const row = (arr, y, state, ptr, cls, name) => arr.forEach((v, k) => {
        const c = k === ptr ? cls : state[k] || '';
        o += `<g class="ac ${c}"><rect x="${X0 + k * S + 3}" y="${y}" width="${S - 6}" height="${CH}" rx="6"/><text x="${X0 + k * S + S / 2}" y="${y + 26}" text-anchor="middle" style="font-size:14px">${v}</text></g>`;
        if (k === ptr) o += `<text class="cn" x="${X0 + k * S + S / 2}" y="${name === 'i' ? y - 6 : y + CH + 16}" text-anchor="middle">${name}</text>`;
      });
      row(s.m, Y1, s.mState, s.i, 'cur', 'i');
      row(s.w, Y2, s.wState, s.j, 'fresh', 'j');
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 8} ${Y2 + CH + 24}" role="img" aria-label="정렬된 남녀 키와 두 포인터">${o}</svg>`;
    },
  };
}
