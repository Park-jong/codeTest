// ───────── 27315 틀리는 건 싫으니까 쉬운 문제에 올인하려고 합니다 ─────────
{
  const M = 5, HD = 2, HP = 2;
  const PROB = [[3, 5, 0, 0], [2, 2, 0, 0], [8, 9, 0, 1], [4, 7, 1, 0], [6, 10, 0, 0], [5, 4, 0, 0]], N = PROB.length;

  SIMS['Main_27315_틀리는건싫으니까'] = {
    summary: `문제마다 아이디어 난이도 D, 구현 난이도 P, 데이터 유무, 에디토리얼 유무가 있습니다. 아이디어 능력이 D 이상이어야 풀 수 있고(에디토리얼이 있으면 능력 × 2 ≥ D일 때 D와 P를 절반으로), 구현 능력보다 P가 크면 그 차이만큼 틀립니다(데이터가 있으면 안 틀림). 한 문제를 풀 때마다 두 능력이 1씩 오를 때, M문제를 푸는 동안 틀리는 횟수의 최솟값을 구합니다.`,
    idea: `능력은 문제를 풀수록 오르기만 하므로, 틀리지 않고 풀 수 있는 문제부터 최대한 풉니다. 아이디어 조건을 만족한 문제를 "풀 수 있는 문제" 우선순위 큐에 옮기는데, 데이터가 있는 문제를 먼저, 그다음 구현 난이도가 낮은 순으로 꺼냅니다. 틀리지 않고 풀 수 있는 문제가 하나도 없을 때만 구현 난이도가 가장 낮은 문제를 틀려 가며 풀고, 능력이 오르면 다시 큐를 채웁니다.`,
    input: `${N} ${M}\n${PROB.map(p => p.join(' ')).join('\n')}\n${HD} ${HP}`,
    output: '2',
    inputNote: `문제 6개 중 5개를 풉니다. 처음 능력은 아이디어 2, 구현 2라 쉬운 문제부터 풀며 능력을 올려야 어려운 문제를 덜 틀리고 풀 수 있습니다.`,
    ranges: [[39, 103]],
    legend: [['path', '푼 문제'], ['fresh', '아이디어가 떠올라 풀 수 있는 문제'], ['cur', '방금 푼 문제'], ['trybad2', '틀려 가며 푼 문제']],
    gen() {
      const ps = PROB.map(([d, p, t, e], i) => ({ i, d, p, data: t > 0, ed: e > 0, st: 'locked' }));
      let idea = HD, solve = HP, wrong = 0, cnt = 0;
      const normal = ps.filter(x => !x.ed), edit = ps.filter(x => x.ed), poss = [];
      const rec = recorder();
      const st = {};
      const snap = (cur, bad) => Object.assign(st, { ps: ps.map(x => ({ ...x })), cur, bad });
      const vars = () => [['아이디어', idea], ['구현', solve], ['푼 수', cnt], ['틀린 횟수', wrong]];
      snap(-1, false);
      rec.push(40, `처음 능력은 아이디어 ${idea}, 구현 ${solve}입니다.`, st, vars());
      const sortPoss = () => poss.sort((a, b) => a.data === b.data ? a.p - b.p : (b.data ? 1 : -1));
      while (true) {
        normal.sort((a, b) => a.d - b.d); edit.sort((a, b) => a.d - b.d);
        while (normal.length && normal[0].d <= idea) { const x = normal.shift(); x.st = 'poss'; poss.push(x); }
        while (edit.length && edit[0].d <= idea * 2) { const x = edit.shift(); x.d = Math.floor(x.d / 2); x.p = Math.floor(x.p / 2); x.st = 'poss'; poss.push(x); }
        if (!poss.length) break;
        sortPoss();
        let c = 0;
        while (poss.length) {
          const x = poss[0];
          if (!x.data && x.p > solve) break;
          poss.shift(); c++; x.st = 'done';
          const before = solve;
          idea++; solve++; cnt++;
          snap(x.i, false);
          rec.push(82, `${x.i + 1}번 문제(${x.ed ? '에디토리얼로 ' : ''}구현 ${x.p}${x.data ? ', 데이터 있음' : ''})는 ${x.data ? '데이터가 있어' : `구현 능력 ${before} 이하라`} 틀리지 않고 풉니다. 능력이 1씩 올라갑니다.`, st, vars());
          if (cnt === M) break;
        }
        if (cnt >= M) break;
        if (c === 0) {
          sortPoss();
          const x = poss.shift();
          const w = x.p - solve; wrong += w; x.st = 'done';
          idea++; solve++; cnt++;
          snap(x.i, true);
          rec.push(100, `틀리지 않고 풀 수 있는 문제가 없어, 구현 난이도가 가장 낮은 ${x.i + 1}번(구현 ${x.p})을 ${w}번 틀려 가며 풉니다.`, st, vars());
          if (cnt >= M) break;
        }
      }
      rec.push(48, cnt < M ? `${M}문제를 풀 수 없어 -1입니다.` : `${M}문제를 푸는 동안 틀린 횟수는 ${wrong}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 8, CW = 74, RH = 34, Y0 = 26;
      let o = '';
      ['문제', '아이디어 D', '구현 P', '데이터', '에디토리얼'].forEach((h, c) => { o += `<text class="cap" x="${X0 + c * (CW + 4) + CW / 2}" y="16" text-anchor="middle" style="font-size:12px">${h}</text>`; });
      s.ps.forEach((x, r) => {
        const y = Y0 + r * RH;
        const cls = x.i === s.cur ? (s.bad ? 'trybad2' : 'cur') : x.st === 'done' ? 'path' : x.st === 'poss' ? 'fresh' : '';
        [`${x.i + 1}번`, x.d, x.p, x.data ? 'O' : '', x.ed ? 'O' : ''].forEach((t, c) => { o += `<g class="ac ${c === 0 ? cls : ''}"><rect x="${X0 + c * (CW + 4)}" y="${y}" width="${CW}" height="${RH - 6}" rx="6"/><text x="${X0 + c * (CW + 4) + CW / 2}" y="${y + RH / 2 + 1}" text-anchor="middle" style="font-size:13px">${t}</text></g>`; });
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + 5 * (CW + 4)} ${Y0 + N * RH + 4}" role="img" aria-label="문제 목록">${o}</svg>`;
    },
  };
}
