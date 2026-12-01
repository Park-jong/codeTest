// ───────── 2096 내려가기 ─────────
{
  const MAP = [[3, 1, 7], [5, 2, 9], [4, 8, 1], [6, 3, 2]], N = MAP.length;

  SIMS['Main_2096_내려가기'] = {
    summary: `N줄, 줄마다 숫자 세 개가 있습니다. 첫 줄에서 시작해 한 줄씩 내려가며, 다음 줄에서는 바로 아래 칸이나 그 대각선 칸으로만 갈 수 있을 때 얻을 수 있는 합의 최댓값과 최솟값을 구합니다.`,
    idea: `칸 (i, j)에 도착했을 때의 최대 합은 윗줄에서 갈 수 있는 칸들(j-1, j, j+1)의 최대 합 중 가장 큰 값에 자기 수를 더한 값입니다. 최솟값도 같은 방법으로 따로 구하고, 마지막 줄에서 각각 가장 큰 값과 작은 값을 고릅니다.`,
    input: `${N}\n${MAP.map(r => r.join(' ')).join('\n')}`,
    output: '30 6',
    inputNote: `네 줄짜리 입력입니다. 가장자리 칸은 옆 칸 하나와 아래 칸만 볼 수 있습니다.`,
    ranges: [[24, 53]],
    legend: [['cur', '지금 채우는 줄'], ['vis', '채운 칸']],
    gen() {
      const mx = MAP.map(r => r.map(() => null)), mn = MAP.map(r => r.map(() => null));
      mx[0] = MAP[0].slice(); mn[0] = MAP[0].slice();
      const st = { mx: mx.map(r => r.slice()), mn: mn.map(r => r.slice()), row: 0 };
      const rec = recorder();
      const vars = () => [['줄', st.row + 1]];
      rec.push(32, `첫 줄은 그 수 자체가 최대·최소 합입니다.`, st, vars());
      for (let i = 1; i < N; i++) {
        const notes = [];
        for (let j = 0; j < 3; j++) {
          const ks = [j - 1, j, j + 1].filter(k => k >= 0 && k <= 2);
          mx[i][j] = Math.max(...ks.map(k => mx[i - 1][k])) + MAP[i][j];
          mn[i][j] = Math.min(...ks.map(k => mn[i - 1][k])) + MAP[i][j];
          notes.push(`${j + 1}번째 칸 최대 ${mx[i][j]}, 최소 ${mn[i][j]}`);
        }
        Object.assign(st, { mx: mx.map(r => r.slice()), mn: mn.map(r => r.slice()), row: i });
        rec.push(43, `${i + 1}번째 줄 (${MAP[i].join(', ')}): 윗줄에서 갈 수 있는 칸 중 가장 큰/작은 합에 자기 수를 더합니다. ${notes.join(', ')}.`, st, vars());
      }
      const a = Math.max(...mx[N - 1]), b = Math.min(...mn[N - 1]);
      rec.push(53, `마지막 줄에서 최대 ${a}, 최소 ${J(b, '을/를')} 고르고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, GAP = 30, O = 8;
      let o = '';
      [['수', MAP], ['최대 합', s.mx], ['최소 합', s.mn]].forEach(([title, tb], t) => {
        const X0 = O + t * (3 * S + GAP);
        o += `<text class="cap" x="${X0}" y="16" style="font-size:13px">${title}</text>`;
        tb.forEach((r, i) => r.forEach((v, j) => { o += `<g class="ac ${t && i === s.row ? 'cur' : t && v != null ? 'vis' : !t && i === s.row ? 'fresh' : v == null ? 'blank' : ''}"><rect x="${X0 + j * S + 2}" y="${24 + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${24 + i * S + S / 2 + 5}" text-anchor="middle" style="font-size:14px">${v ?? ''}</text></g>`; }));
      });
      return `<svg class="anim-svg" viewBox="0 0 ${O * 2 + 9 * S + 2 * GAP} ${30 + N * S}" role="img" aria-label="수와 최대·최소 합 표">${o}</svg>`;
    },
  };
}
