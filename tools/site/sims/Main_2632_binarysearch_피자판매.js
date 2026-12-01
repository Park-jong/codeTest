// ───────── 2632 피자판매 ─────────
{
  const SIZE = 8, PA = [1, 3, 2, 4], PB = [2, 5, 1];

  SIMS['Main_2632_binarysearch_피자판매'] = {
    summary: `원 모양 피자 A, B가 여러 조각으로 나뉘어 있고 조각마다 크기가 다릅니다. 손님이 원하는 크기만큼 팔 때, 한 피자에서는 이어진 조각들만 잘라 갈 수 있고 두 피자에서 함께 가져가도 됩니다. 크기 합이 정확히 원하는 크기가 되는 방법의 수를 구합니다.`,
    idea: `피자마다 이어진 조각 묶음의 크기 합을 모두 구해 정렬합니다(원형이라 시작 조각마다 길이 1 ~ n-1을 보고, 피자 전체는 한 번만 넣음). 그러면 A만 쓰는 경우와 B만 쓰는 경우는 원하는 크기가 몇 개인지 이분 탐색으로 첫 위치와 끝 위치를 찾아 셉니다. 둘을 함께 쓰는 경우는 짧은 쪽 목록의 값 x마다 다른 목록에서 (크기 - x)의 개수를 같은 방법으로 셉니다.`,
    input: `${SIZE}\n${PA.length} ${PB.length}\n${PA.join('\n')}\n${PB.join('\n')}`,
    output: '10',
    inputNote: `원하는 크기는 8입니다. 피자 A는 1, 3, 2, 4, 피자 B는 2, 5, 1 조각으로 원을 이룹니다.`,
    ranges: [[23, 119]],
    legend: [['cur', '지금 고른 값 x'], ['path', '이분 탐색으로 찾은 같은 값 구간'], ['vis', '크기를 넘어 보지 않는 값']],
    gen() {
      const sums = p => { const n = p.length, r = []; for (let i = 0; i < n; i++) { let s = p[i]; r.push(s); for (let j = (i + 1) % n; j !== (i + n - 1) % n; j = (j + 1) % n) { s += p[j]; r.push(s); } if (i === 0) { s += p[n - 1]; r.push(s); } } return r.sort((a, b) => a - b); };
      const A = sums(PA), B = sums(PB);
      const range = (arr, x) => { const l = arr.indexOf(x), r = arr.lastIndexOf(x); return l < 0 ? null : [l, r]; };
      const rec = recorder();
      let count = 0;
      const st = { A, B, ca: -1, cb: -1, ra: null, rb: null, cut: null };
      const vars = () => [['count', count]];
      const snap = (line, msg, o = {}) => { Object.assign(st, { ca: -1, cb: -1, ra: null, rb: null, cut: null }, o); rec.push(line, msg, st, vars()); };
      snap(24, `두 피자의 이어진 조각 합을 모두 구해 정렬했습니다. A는 ${A.length}개, B는 ${B.length}개입니다.`);
      let r = range(A, SIZE); count += r ? r[1] - r[0] + 1 : 0;
      snap(57, `A만 쓰는 경우: A 목록에서 ${SIZE}의 첫 위치와 끝 위치를 이분 탐색으로 찾으면 ${r ? `${r[1] - r[0] + 1}개` : '없음'}입니다.`, { ra: r });
      r = range(B, SIZE); count += r ? r[1] - r[0] + 1 : 0;
      snap(58, `B만 쓰는 경우: B 목록에서 ${SIZE}${J(SIZE, '은/는').slice(-1)} ${r ? `${r[1] - r[0] + 1}개` : '없습니다'}${r ? '입니다' : ''}.`, { rb: r });
      const small = A.length <= B.length ? 'A' : 'B', S = small === 'A' ? A : B, O = small === 'A' ? B : A;
      for (let i = 0; i < S.length; i++) {
        const x = S[i];
        if (x > SIZE) { snap(71, `${small} 목록의 ${J(x, '은/는')} 이미 ${SIZE}보다 커서 남은 값은 보지 않습니다.`, small === 'A' ? { ca: i, cut: ['A', i] } : { cb: i, cut: ['B', i] }); break; }
        const rr = range(O, SIZE - x), c = rr ? rr[1] - rr[0] + 1 : 0; count += c;
        const o = small === 'A' ? { ca: i, rb: rr } : { cb: i, ra: rr };
        snap(72, `함께 쓰는 경우: ${small} 쪽에서 ${x}만큼 가져가면 ${small === 'A' ? 'B' : 'A'} 쪽에서 ${SIZE - x}${J(SIZE - x, '이/가').slice(-1)} 필요합니다. ${rr ? `${c}개 있어 더합니다` : '없습니다'}.`, o);
      }
      snap(27, `모두 더하면 ${count}가지이고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 36, OX = 30;
      let o = '';
      [['A', s.A, s.ca, s.ra], ['B', s.B, s.cb, s.rb]].forEach(([nm, arr, c, rg], r) => {
        const y = 20 + r * 80;
        o += `<text class="cap" x="4" y="${y + 24}">${nm}</text>`;
        arr.forEach((v, i) => {
          const cut = s.cut && s.cut[0] === nm && i > s.cut[1];
          const cls = i === c ? 'cur' : rg && i >= rg[0] && i <= rg[1] ? 'path' : cut ? 'vis' : '';
          o += `<g class="ac ${cls}"><rect x="${OX + i * S + 1.5}" y="${y}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${OX + i * S + S / 2}" y="${y + S / 2 + 4}" text-anchor="middle">${v}</text></g><text class="cn" x="${OX + i * S + S / 2}" y="${y + S + 12}" text-anchor="middle">${i}</text>`;
        });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${OX + Math.max(s.A.length, s.B.length) * S + 8} 180" role="img" aria-label="조각 합 목록">${o}</svg>`;
    },
  };
}
