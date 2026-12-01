// ───────── 26607 시로코와 은행털기 ─────────
{
  const K = 2, X = 5, PEOPLE = [[1, 4], [4, 1], [2, 3], [5, 0]], N = PEOPLE.length, P = X * K;

  SIMS['Main_26607_시로코와은행털기'] = {
    summary: `지원자마다 힘 a와 스피드 b가 있고 모두 a + b = x로 같습니다. n명 중 k명을 뽑아 (힘의 합) × (스피드의 합)을 최대로 만듭니다.`,
    idea: `힘의 합을 S라 하면 스피드의 합은 k·x - S로 정해집니다. 그래서 "k명을 뽑았을 때 힘의 합으로 가능한 값"만 알면 되고, 이는 isPossible[뽑은 수 - 1][힘의 합]을 채우는 배낭 문제입니다. 사람마다 뽑은 수를 큰 쪽부터 갱신해 같은 사람을 두 번 쓰지 않습니다. 마지막에 가능한 S 중 S·(k·x - S)가 가장 큰 값을 고릅니다.`,
    input: `${N} ${K} ${X}\n${PEOPLE.map(p => p.join(' ')).join('\n')}`,
    output: '25',
    inputNote: `x = 5, 2명을 뽑습니다. 힘의 합이 5면 스피드의 합도 5라 5 × 5 = 25가 가장 큽니다. (1, 4)와 (4, 1)을 뽑으면 됩니다.`,
    ranges: [[26, 48]],
    legend: [['vis', '만들 수 있는 힘의 합'], ['path', '이번 사람으로 새로 만든 합'], ['dep', '가장 좋은 힘의 합']],
    gen() {
      const ok = Array.from({ length: K }, () => Array(P + 1).fill(false));
      const st = { ok: ok.map(r => r.slice()), fresh: [], best: -1, who: -1 };
      const rec = recorder();
      const vars = () => [['k·x', P]];
      PEOPLE.forEach(([a], i) => {
        const fresh = [];
        for (let j = K - 1; j >= 0; j--) {
          if (j === 0) { if (!ok[0][a]) fresh.push([0, a]); ok[0][a] = true; continue; }
          for (let s = a; s <= P; s++) if (ok[j - 1][s - a] && !ok[j][s]) { ok[j][s] = true; fresh.push([j, s]); }
        }
        Object.assign(st, { ok: ok.map(r => r.slice()), fresh, who: i });
        rec.push(37, `${i + 1}번 (힘 ${a}): ${fresh.length ? J(fresh.map(([j, s]) => `${j + 1}명 합 ${s}`).join(', '), '을/를') + ' 새로 만들 수 있습니다' : '새로 만들 수 있는 합이 없습니다'}.`, st, vars());
      });
      let res = 0, bs = -1; const cand = [];
      for (let s = 0; s <= P; s++) if (ok[K - 1][s]) { cand.push(`${s} × ${P - s} = ${s * (P - s)}`); if (s * (P - s) > res) { res = s * (P - s); bs = s; } }
      Object.assign(st, { fresh: [], best: bs, who: -1 });
      rec.push(45, `${K}명의 힘의 합으로 가능한 값마다 곱을 보면 ${cand.join(', ')}. 최댓값 ${J(res, '이/가')} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 40, X0 = 60;
      let o = '';
      for (let v = 0; v <= P; v++) o += `<text class="cn" x="${X0 + v * S + S / 2}" y="16" text-anchor="middle">${v}</text>`;
      s.ok.forEach((r, j) => {
        o += `<text class="cap" x="4" y="${26 + j * 46 + 26}" style="font-size:13px">${j + 1}명</text>`;
        r.forEach((v, c) => { const cls = j === K - 1 && c === s.best ? 'dep' : s.fresh.some(([a, b]) => a === j && b === c) ? 'path' : v ? 'vis' : 'blank'; o += `<g class="ac ${cls}"><rect x="${X0 + c * S + 2}" y="${26 + j * 46}" width="${S - 4}" height="40" rx="6"/><text x="${X0 + c * S + S / 2}" y="${26 + j * 46 + 26}" text-anchor="middle" style="font-size:13px">${v ? '✓' : ''}</text></g>`; });
      });
      o += `<text class="cn" x="${X0}" y="${30 + K * 46 + 14}">열 = 힘의 합${s.who >= 0 ? ` · ${s.who + 1}번까지 본 상태` : ''}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + (P + 1) * S + 8} ${30 + K * 46 + 24}" role="img" aria-label="가능한 힘의 합 표">${o}</svg>`;
    },
  };
}
