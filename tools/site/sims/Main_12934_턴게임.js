// ───────── 12934 턴 게임 ─────────
{
  const X = 13, Y = 8;

  SIMS['Main_12934_턴게임'] = {
    summary: `두 사람이 게임을 하는데 i번째 턴의 승자는 i점을 얻습니다. 게임이 끝난 뒤 두 사람의 점수가 x, y일 때, x점인 사람이 이긴 턴 수의 최솟값을 구합니다. 그런 결과가 나올 수 없으면 -1입니다.`,
    idea: `턴이 n번이면 총점은 1 + 2 + … + n = n(n+1)/2이어야 하므로, x + y가 삼각수가 아니면 -1입니다. 이긴 턴 수를 최소로 하려면 큰 점수부터 가져가야 합니다. 그래서 n부터 내려가는 연속한 수 중 합이 x를 넘지 않는 가장 긴 구간을 이분 탐색으로 찾고, 남은 점수는 그보다 작은 수 하나로 채웁니다(1~n 안에 있으므로 항상 가능).`,
    input: `${X} ${Y}`,
    output: '3',
    inputNote: `x = 13, y = 8이라 총점 21 = 1 + 2 + … + 6, 턴은 6번입니다. 6 + 5 = 11을 가져가고 남은 2를 한 턴으로 채웁니다.`,
    ranges: [[20, 69]],
    legend: [['path', 'x점인 사람이 이긴 턴'], ['cur', '이분 탐색으로 보는 구간 [mid, n]'], ['trybad2', '합이 x를 넘는 구간']],
    gen() {
      const total = X + Y;
      const n = Math.floor(Math.sqrt(total * 2));
      const rec = recorder();
      const st = { n, won: [], range: null, bad: false };
      const vars = () => [['남은 점수', st.goal ?? X], ['이긴 턴 수', st.won.length]];
      if (n * (n + 1) !== total * 2) { rec.push(27, `x + y = ${total}은 삼각수가 아니라 -1입니다.`, st, vars()); return rec.frames; }
      rec.push(25, `x + y = ${total} = 1 + 2 + … + ${n}이므로 턴은 ${n}번입니다. 큰 점수부터 가져가 ${X}점을 만듭니다.`, st, vars());
      let goal = X;
      const won = [];
      while (goal > 0) {
        if (n >= goal) {
          const avail = goal;
          won.push(avail); goal = 0;
          Object.assign(st, { won: won.slice(), range: null, goal });
          rec.push(47, `남은 ${J(avail, '이/가')} ${n} 이하이고 아직 안 가져간 수라, ${avail}점 턴 하나로 채웁니다.`, st, vars());
          break;
        }
        let left = 1, right = n, mid0 = 0, rem = 0;
        while (left <= right) {
          const mid = Math.floor((left + right) / 2), sum = (mid + n) * (n - mid + 1) / 2;
          const ok = sum <= goal;
          Object.assign(st, { range: [mid, n], bad: !ok, goal });
          rec.push(ok ? 57 : 61, `[${mid}, ${n}]의 합은 ${sum}입니다. ${ok ? `${goal} 이하라 가능하니 더 길게(mid를 왼쪽으로) 해 봅니다.` : `${J(goal, '을/를')} 넘으니 더 짧게 합니다.`}`, st, vars());
          if (ok) { mid0 = mid; rem = goal - sum; right = mid - 1; } else left = mid + 1;
        }
        for (let v = n; v >= mid0; v--) won.push(v);
        goal = rem;
        Object.assign(st, { won: won.slice(), range: null, goal });
        rec.push(37, `가장 긴 구간은 [${mid0}, ${n}]입니다. ${n - mid0 + 1}턴을 이기고 남은 점수는 ${rem}입니다.`, st, vars());
      }
      rec.push(40, `x점인 사람이 이긴 턴은 최소 ${won.length}번(${won.sort((a, b) => b - a).join(', ')}점)이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const vals = Array.from({ length: s.n }, (_, i) => i + 1);
      return arraySvg(vals, { base: 1, caption: '턴별 점수', cls: i => { const v = i + 1; if (s.won.includes(v)) return 'path'; if (s.range && v >= s.range[0] && v <= s.range[1]) return s.bad ? 'trybad2' : 'cur'; return ''; } });
    },
  };
}
