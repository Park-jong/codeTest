// ───────── 17232 생명 게임 ─────────
{
  const N = 5, M = 6, T = 2, K = 1, A = 2, B = 3;
  const INIT = ['......', '..*...', '...*..', '.***..', '......'];

  SIMS['Main_17232_누적합_생명게임'] = {
    summary: `N×M 격자의 칸마다 생명이 있거나(*) 없습니다(.). 매 시간마다 각 칸을 중심으로 한 (2K+1)×(2K+1) 정사각형 안의 다른 생명 수를 세어, 생명이 있는 칸은 그 수가 a 이상 b 이하면 살아남고, 없는 칸은 a 초과 b 이하면 새로 태어나며, 나머지는 없어집니다. T시간 뒤의 격자를 구합니다.`,
    idea: `칸마다 주변 정사각형을 일일이 세면 느리므로, 매 시간 2차원 누적합을 만들어 둡니다. 그러면 어떤 정사각형 안의 생명 수도 누적합 네 개로 O(1)에 구할 수 있고, 거기서 자기 자신을 빼면 주변 생명 수입니다. 새 상태는 누적합을 만든 뒤에 계산하므로 같은 시간 안의 변화가 서로 영향을 주지 않습니다.`,
    input: `${N} ${M} ${T}\n${K} ${A} ${B}\n${INIT.join('\n')}`,
    output: '......\n......\n...*..\n.*.*..\n..**..',
    inputNote: `K = 1, a = 2, b = 3이라 콘웨이의 생명 게임과 같은 규칙입니다(이웃 2~3이면 생존, 3이면 탄생). 글라이더 모양이 2시간 동안 움직입니다.`,
    ranges: [[29, 57]],
    legend: [['path', '생명이 있는 칸'], ['fresh', '이번에 태어날 칸'], ['dead', '이번에 사라질 칸']],
    gen() {
      let board = INIT.map(r => [...r].map(c => c === '*' ? 1 : 0));
      const rec = recorder();
      const st = { board: board.map(r => r.slice()), cnt: null, next: null, t: 0 };
      const vars = () => [['시간', st.t]];
      rec.push(29, `처음 격자입니다.`, st, vars());
      for (let step = 1; step <= T; step++) {
        const sum = Array.from({ length: N + 1 }, () => Array(M + 1).fill(0));
        for (let i = 1; i <= N; i++) for (let j = 1; j <= M; j++) sum[i][j] = sum[i - 1][j] + sum[i][j - 1] - sum[i - 1][j - 1] + board[i - 1][j - 1];
        const cnt = board.map(r => r.map(() => 0)), next = board.map(r => r.slice());
        for (let i = 0; i < N; i++) for (let j = 0; j < M; j++) {
          const xl = Math.max(j - K, 0), xh = Math.min(j + K, M - 1), yl = Math.max(i - K, 0), yh = Math.min(i + K, N - 1);
          const c = board[i][j], r = sum[yh + 1][xh + 1] - sum[yl][xh + 1] - sum[yh + 1][xl] + sum[yl][xl] - c;
          cnt[i][j] = r;
          next[i][j] = (c === 1 && r >= A && r <= B) || (c === 0 && r > A && r <= B) ? 1 : 0;
        }
        const born = next.flat().filter((v, k) => v && !board.flat()[k]).length, die = next.flat().filter((v, k) => !v && board.flat()[k]).length;
        Object.assign(st, { board: board.map(r => r.slice()), cnt, next, t: step - 1 });
        rec.push(43, `${step}시간째: 누적합으로 칸마다 주변 생명 수를 셉니다(칸 아래 숫자). 태어날 칸 ${born}곳, 사라질 칸 ${die}곳입니다.`, st, vars());
        board = next;
        Object.assign(st, { board: board.map(r => r.slice()), cnt: null, next: null, t: step });
        rec.push(46, `${step}시간 뒤의 격자입니다.`, st, vars());
      }
      rec.push(51, `${T}시간 뒤의 격자를 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, M, k => {
        const r = Math.floor(k / M), c = k % M, v = s.board[r][c];
        let cls = v ? 'path' : '';
        if (s.next) { if (!v && s.next[r][c]) cls = 'fresh'; else if (v && !s.next[r][c]) cls = 'dead'; }
        return { cls, t: v ? '*' : '', sub: s.cnt ? s.cnt[r][c] : null };
      });
    },
  };
}
