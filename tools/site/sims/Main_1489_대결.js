// ───────── 1489 대결 ─────────
{
  const A0 = [5, 8, 3, 5], B0 = [6, 3, 8, 5], N = A0.length;

  SIMS['Main_1489_대결'] = {
    summary: `두 팀이 N명씩 일대일로 한 번씩 대결합니다. 능력치가 높으면 이기고(2점), 같으면 비깁니다(1점). 대결 상대를 마음대로 짝지을 때 팀 A가 얻을 수 있는 최대 점수를 구합니다.`,
    idea: `두 팀을 오름차순으로 정렬하고 A의 약한 사람부터 상대를 정합니다. A[i]는 아직 남은 B 중 가장 약한 사람과 붙어 이기거나 비기거나, 아니면 B의 가장 강한 사람에게 져 주는 것이 최선입니다. 그래서 진 사람 수 lose만 알면 A[i]의 상대가 B[i - lose]로 정해집니다. dp[win][draw][lose] = 그 결과가 가능한지를 채우고, 가능한 상태 중 2×win + draw의 최댓값이 답입니다.`,
    input: `${N}\n${A0.join(' ')}\n${B0.join(' ')}`,
    output: '5',
    inputNote: `정렬하면 A = 3 5 5 8, B = 3 5 6 8로 같은 능력치가 많습니다. 3끼리 비기는 것보다 A의 3을 B의 8에게 져 주고 나머지가 한 칸씩 아래 상대를 만나는 편이 낫습니다.`,
    ranges: [[28, 58]],
    legend: [['cur', '지금 대결하는 두 사람'], ['path', '이기거나 비긴 상대로 이미 쓴 B'], ['dead', '져 준 상대로 쓴 B (큰 쪽부터)'], ['fresh', '새로 가능해진 상태']],
    gen() {
      const A = A0.slice().sort((a, b) => a - b), B = B0.slice().sort((a, b) => a - b);
      const dp = new Set(['0,0,0']);
      const rec = recorder();
      const st = { A, B, i: -1, opp: -1, lose: 0, level: [], next: [], fresh: [] };
      const vars = () => [['i', st.i < 0 ? '-' : st.i], ['상태 (승,무,패)', st.state || '-']];
      const list = i => [...dp].map(s => s.split(',').map(Number)).filter(([w, d, l]) => w + d + l === i);
      st.level = list(0);
      rec.push(31, `두 팀을 정렬합니다. A = ${A.join(' ')}, B = ${B.join(' ')}. 아무도 대결하지 않은 상태 (승 0, 무 0, 패 0)만 가능합니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const level = list(i), next = [];
        for (let win = 0; win <= i; win++) for (let draw = 0; draw <= i - win; draw++) {
          const lose = i - win - draw;
          if (!dp.has(`${win},${draw},${lose}`)) continue;
          const j = i - lose, add = [];
          let msg, line;
          if (A[i] > B[j]) { add.push([win + 1, draw, lose]); msg = `더 강하므로(${A[i]} > ${B[j]}) 이깁니다`; line = 38; }
          else if (A[i] === B[j]) { add.push([win, draw + 1, lose], [win, draw, lose + 1]); msg = `능력치가 같으므로(${A[i]} = ${B[j]}) 비기거나, 가장 강한 남은 상대에게 져 줄 수 있습니다`; line = 40; }
          else { add.push([win, draw, lose + 1]); msg = `더 약해서(${A[i]} < ${B[j]}) 이길 수 없으니 가장 강한 남은 상대에게 져 줍니다`; line = 43; }
          add.forEach(([w, d, l]) => { const k = `${w},${d},${l}`; if (!dp.has(k)) { dp.add(k); next.push([w, d, l]); } });
          Object.assign(st, { i, opp: j, lose, level, next: next.slice(), fresh: add, state: `(${win}, ${draw}, ${lose})` });
          rec.push(line, `상태 (승 ${win}, 무 ${draw}, 패 ${lose})에서 A의 ${i + 1}번째(${A[i]})는 ${lose ? `져 준 ${lose}명이 B의 큰 쪽 ${lose}명을 썼으므로` : '아직 져 준 사람이 없으므로'} B[${j}] = ${J(B[j], '과/와')} 붙습니다. ${msg}.`, st, vars());
        }
      }
      let best = 0, arg = null;
      for (const [w, d, l] of list(N)) if (2 * w + d > best) { best = 2 * w + d; arg = [w, d, l]; }
      Object.assign(st, { i: N, opp: -1, lose: 0, level: list(N), next: [], fresh: arg ? [arg] : [], state: arg ? `(${arg.join(', ')})` : '-' });
      rec.push(54, `${N}명이 모두 대결한 뒤 가능한 상태는 ${list(N).length}가지입니다. 그중 (승 ${arg[0]}, 무 ${arg[1]}, 패 ${arg[2]})의 2×${arg[0]} + ${arg[1]} = ${best}점이 가장 크고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, X0 = 70;
      let o = '';
      [['A', s.A], ['B', s.B]].forEach(([name, arr], r) => {
        const y = 10 + r * (S + 14);
        o += `<text class="cap" x="8" y="${y + S / 2 + 2}" style="font-size:14px">팀 ${name}</text>`;
        arr.forEach((v, k) => {
          let cls = '';
          if (r === 0) cls = k === s.i ? 'cur' : '';
          else if (s.i >= 0 && s.i < N) cls = k === s.opp ? 'cur' : k < s.opp ? 'path' : k >= N - s.lose ? 'dead' : '';
          o += `<g class="ac ${cls}"><rect x="${X0 + k * S + 2}" y="${y}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + k * S + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${v}</text></g>`;
        });
      });
      const y0 = 10 + 2 * (S + 14) + 8;
      const title = s.i < 0 ? '처음 가능한 상태' : s.i >= N ? `${N}명 대결 후 가능한 상태` : `${s.i}명 대결 후 → ${s.i + 1}명 대결 후 새로 가능해진 상태`;
      o += `<text class="cap" x="8" y="${y0 + 12}" style="font-size:13px">${title} (승, 무, 패)</text>`;
      const show = s.i < 0 || s.i >= N ? s.level : s.next;
      const key = a => a.join(',');
      show.forEach((a, k) => {
        const x = 8 + (k % 5) * 92, y = y0 + 22 + Math.floor(k / 5) * 36;
        const cls = s.fresh.some(b => key(b) === key(a)) ? 'fresh' : 'vis';
        o += `<g class="ac ${cls}"><rect x="${x}" y="${y}" width="86" height="30" rx="6"/><text x="${x + 43}" y="${y + 20}" text-anchor="middle" style="font-size:14px">(${a.join(', ')})</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(X0 + N * S + 8, 470)} ${y0 + 22 + 2 * 36}" role="img" aria-label="정렬된 두 팀과 가능한 상태">${o}</svg>`;
    },
  };
}
