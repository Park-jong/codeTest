// ───────── 14610 좋은 대회 ─────────
{
  const M = 4, ROWS = [[3, 1, 1, -1, -1], [2, 1, 0, -1, -1], [1, 1, 0, 0, -1]]; // [푼 문제 수, 결과…] (-1 = 깨져서 안 보임)
  const N = ROWS.length;

  SIMS['Main_14610_좋은대회'] = {
    summary: `스코어보드의 오른쪽 위가 삼각형 모양으로 깨져 일부 결과(-1)를 볼 수 없습니다. 참가자마다 푼 문제 수는 알 때, 안 보이는 칸을 마음대로 채워 "모두 한 문제 이상, 모든 문제가 한 번 이상 풀림, 전부 푼 사람 없음"을 만들 수 있는지 판단합니다.`,
    idea: `푼 문제 수가 0이거나 M인 참가자가 있으면 바로 불가능합니다. 그 외에는 참가자마다 아직 채워야 할 개수만큼, 안 보이는 칸 중 지금까지 아무도 못 푼 문제부터 1로 채웁니다. 다 채운 뒤에도 아무도 못 푼 문제가 남으면 NO, 없으면 YES입니다.`,
    input: `${N} ${M}\n${ROWS.map(r => r.join(' ')).join('\n')}`,
    output: 'YES',
    inputNote: `보이는 결과로는 3·4번 문제를 아무도 못 풀었습니다. 1등의 안 보이는 칸에 3번, 2등의 안 보이는 칸에 4번을 채우면 좋은 대회가 됩니다.`,
    ranges: [[32, 50]],
    legend: [['vis', '보이는 정답'], ['path', '안 보이는 칸을 정답으로 채움'], ['blank', '안 보이는 칸'], ['cur', '지금 보는 참가자']],
    gen() {
      const res = ROWS.map(r => r.slice(1)), filled = res.map(r => r.map(() => false));
      const cnt = Array(M).fill(0), c = ROWS.map(r => r.slice(1).filter(v => v === 1).length);
      res.forEach(r => r.forEach((v, j) => { if (v === 1) cnt[j]++; }));
      const st = { filled: filled.map(r => r.slice()), cnt: cnt.slice(), cur: -1 };
      const rec = recorder();
      const vars = () => [['문제별 정답 수', st.cnt.join(' ')]];
      rec.push(32, `보이는 결과로 문제별 정답 수를 세면 ${cnt.join(', ')}입니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        const need = ROWS[i][0], add = [];
        for (let j = 0; j < M && c[i] < need; j++) if (res[i][j] === -1 && cnt[j] === 0) { cnt[j]++; c[i]++; filled[i][j] = true; add.push(j + 1); }
        Object.assign(st, { filled: filled.map(r => r.slice()), cnt: cnt.slice(), cur: i });
        rec.push(39, `${i + 1}등(푼 문제 ${need}개, 보이는 정답 ${need - (need - c[i]) - add.length}개): ${add.length ? `아직 아무도 못 푼 ${add.join(', ')}번을 안 보이는 칸에서 정답으로 채웁니다.` : '더 채우지 않아도 됩니다.'}`, st, vars());
      }
      st.cur = -1;
      rec.push(45, `모든 문제의 정답 수가 ${cnt.join(', ')}로 0인 문제가 없어 YES입니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 52, X0 = 110, Y0 = 30;
      let o = '';
      for (let j = 0; j < M; j++) o += `<text class="cn" x="${X0 + j * S + S / 2}" y="20" text-anchor="middle">${j + 1}번</text>`;
      ROWS.forEach((r, i) => {
        o += `<text class="cap" x="4" y="${Y0 + i * S + S / 2 + 5}" style="font-size:13px${i === s.cur ? ';fill:var(--accent-ink);font-weight:700' : ''}">${i + 1}등 · ${r[0]}개</text>`;
        r.slice(1).forEach((v, j) => {
          const fill = s.filled[i][j];
          const cls = fill ? 'path' : v === -1 ? 'blank' : v === 1 ? 'vis' : '';
          o += `<g class="ac ${i === s.cur && !fill && v !== -1 ? 'cur' : cls}"><rect x="${X0 + j * S + 2}" y="${Y0 + i * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + j * S + S / 2}" y="${Y0 + i * S + S / 2 + 6}" text-anchor="middle">${fill ? '1' : v === -1 ? '?' : v}</text></g>`;
        });
      });
      const yb = Y0 + N * S + 22;
      o += `<text class="cn" x="4" y="${yb}">정답 수</text>` + s.cnt.map((v, j) => `<text class="cap" x="${X0 + j * S + S / 2}" y="${yb}" text-anchor="middle" style="font-size:14px${v === 0 ? ';fill:var(--bad)' : ''}">${v}</text>`).join('');
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + M * S + 8} ${yb + 10}" role="img" aria-label="스코어보드">${o}</svg>`;
    },
  };
}
