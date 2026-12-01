// ───────── 14712 넴모넴모 (Easy) ─────────
{
  const N = 2, M = 2;

  SIMS['Main_14712_넴모넴모easy'] = {
    summary: `N×M 격자의 칸마다 넴모를 놓거나 비워 둘 때, 넴모 네 마리가 2×2 정사각형을 이루는 곳이 없는 배치의 가짓수를 구합니다.`,
    idea: `칸을 왼쪽 위부터 차례로 보며 넴모를 놓는 경우와 비우는 경우로 나누는 백트래킹입니다. 지금 칸에 놓으려 할 때 왼쪽, 위, 왼쪽 위 세 칸에 이미 넴모가 있으면 2×2가 완성되므로 놓지 않습니다. 격자를 한 칸씩 밀어(board[x+1][y+1]) 경계 검사 없이 세 칸을 봅니다.`,
    input: `${N} ${M}`,
    output: '15',
    inputNote: `2×2 격자는 16가지 배치 중 네 칸을 모두 채운 한 가지만 안 됩니다.`,
    ranges: [[18, 37]],
    legend: [['path', '넴모'], ['trybad2', '놓으면 2×2가 되는 칸']],
    gen() {
      const board = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
      const st = { b: board.map(r => r.slice()), bad: null, list: [] };
      const rec = recorder();
      let count = 0;
      const vars = () => [['count', count]];
      const dfs = d => {
        const x = Math.floor(d / M), y = d % M;
        if (d === N * M) { count++; st.b = board.map(r => r.slice()); st.bad = null; st.list.push(board.slice(1).map(r => r.slice(1).join('')).join('/')); rec.push(28, `칸을 다 정했습니다. ${count}번째 배치입니다.`, st, vars()); return; }
        if (board[x][y] + board[x][y + 1] + board[x + 1][y] < 3) { board[x + 1][y + 1] = 1; dfs(d + 1); board[x + 1][y + 1] = 0; }
        else { st.b = board.map(r => r.slice()); st.bad = [x, y]; rec.push(31, `(${x + 1}, ${y + 1}) 칸: 왼쪽·위·왼쪽 위에 이미 넴모가 있어 여기에 놓으면 2×2가 됩니다. 놓지 않는 경우만 봅니다.`, st, vars()); }
        dfs(d + 1);
      };
      dfs(0);
      st.bad = null;
      rec.push(19, `가능한 배치는 ${count}가지이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, O = 8;
      let o = '';
      for (let x = 0; x < N; x++) for (let y = 0; y < M; y++) {
        const on = s.b[x + 1][y + 1], bad = s.bad && s.bad[0] === x && s.bad[1] === y;
        o += `<g class="ac ${bad ? 'trybad2' : on ? 'path' : ''}"><rect x="${O + y * S + 2}" y="${O + x * S + 2}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${O + y * S + S / 2}" y="${O + x * S + S / 2 + 6}" text-anchor="middle">${on ? '●' : bad ? '✗' : ''}</text></g>`;
      }
      const X2 = O * 2 + M * S + 20;
      o += `<text class="cn" x="${X2}" y="20">센 배치 ${s.list.length}개</text>`;
      s.list.forEach((p, k) => { o += `<text class="cn" x="${X2 + (k % 4) * 64}" y="${44 + Math.floor(k / 4) * 20}">${p}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${X2 + 4 * 64} ${Math.max(O * 2 + N * S, 60 + Math.ceil(s.list.length / 4) * 20)}" role="img" aria-label="넴모 배치">${o}</svg>`;
    },
  };
}
