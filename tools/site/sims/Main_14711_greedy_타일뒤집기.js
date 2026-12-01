// ───────── 14711 타일 뒤집기 (Easy) ─────────
{
  const N = 5, ROW = '.#..#';

  SIMS['Main_14711_greedy_타일뒤집기'] = {
    summary: `N×N 판의 타일은 한 면이 검정, 한 면이 흰색이고, 타일 하나를 뒤집으면 상하좌우 이웃도 함께 뒤집힙니다. 처음 판에서 검은 타일을 모두 한 번씩 뒤집었더니 전부 흰색이 되었다고 할 때, 첫 행만 주어지면 처음 판 전체를 구합니다.`,
    idea: `검은 타일은 자기 자신을 한 번 뒤집으니, 최종 색은 "이웃이 뒤집은 횟수"의 홀짝만으로 정해지고 모두 짝수여야 합니다. 위 행까지 정해졌다면 (i-1, j)를 홀수 번 뒤집힌 상태에서 바로잡을 수 있는 건 바로 아래 (i, j)뿐입니다. 그래서 위 칸이 홀수면 아래 칸을 검정(뒤집는 칸)으로 정하고 그 이웃의 홀짝을 바꾸며 한 행씩 내려갑니다.`,
    input: `${N}\n${ROW}`,
    output: '.#..#\n#.##.\n.###.\n.##.#\n#..#.',
    inputNote: `5×5 판이고 첫 행은 .#..#입니다. 답은 하나로 정해집니다.`,
    ranges: [[12, 45]],
    legend: [['wall', '검은 타일 (처음 판)'], ['fresh', '이웃 때문에 홀수 번 뒤집힌 칸'], ['cur', '방금 정한 행'], ['vis', '이미 모두 짝수로 맞춘 행']],
    gen() {
      const b = Array.from({ length: N }, () => Array(N).fill(false)), r = b.map(x => x.slice());
      const rec = recorder();
      const st = { b: [], r: [], row: -1 };
      const vars = () => [['정한 행 수', st.row < 0 ? N : st.row + 1]];
      const snap = (line, msg, row) => { Object.assign(st, { b: b.map(x => x.slice()), r: r.map(x => x.slice()), row }); rec.push(line, msg, st, vars()); };
      for (let i = 0; i < N; i++) if (ROW[i] === '#') { if (i > 0) b[0][i - 1] = !b[0][i - 1]; if (i < N - 1) b[0][i + 1] = !b[0][i + 1]; if (N > 1) b[1][i] = true; r[0][i] = true; }
      snap(17, `첫 행은 주어진 대로 검은 타일을 둡니다. 이들이 뒤집히며 이웃 칸(오른쪽 판)의 홀짝이 바뀝니다.`, 0);
      for (let i = 1; i < N; i++) {
        const picked = [];
        for (let j = 0; j < N; j++) if (b[i - 1][j]) { if (j > 0) b[i][j - 1] = !b[i][j - 1]; if (j < N - 1) b[i][j + 1] = !b[i][j + 1]; if (i < N - 1) b[i + 1][j] = !b[i + 1][j]; r[i][j] = true; picked.push(j + 1); }
        snap(42, `${i}행에서 홀수 번 뒤집힌 칸 바로 아래인 ${i + 1}행 ${picked.length ? picked.join(', ') + '열' : '(없음)'}${picked.length ? '을 검은 타일로 정합니다' : ''}. 그러면 ${i}행은 모두 짝수가 됩니다.`, i);
      }
      snap(24, `처음 판이 완성되었습니다. 출력은 실제 실행 결과와 같습니다.`, -1);
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const strip = svg => svg.replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const left = strip(gridSvg(N, N, k => { const i = Math.floor(k / N), j = k % N; return { cls: s.r[i][j] ? 'wall' : i === s.row ? 'cur' : '', t: s.r[i][j] ? '#' : '' }; }));
      const right = strip(gridSvg(N, N, k => { const i = Math.floor(k / N), j = k % N; if (s.row < 0 || i < s.row) return { cls: 'vis', t: '' }; return { cls: s.b[i][j] ? 'fresh' : '', t: s.b[i][j] ? '홀' : '' }; }));
      const cs = Math.min(52, Math.floor(472 / N)), w = N * cs + 8;
      return `<svg class="anim-svg" viewBox="0 0 ${w * 2 + 30} ${w + 26}" role="img" aria-label="처음 판과 홀짝 판"><text class="cap" x="4" y="14">처음 판 (구하는 것)</text><text class="cap" x="${w + 34}" y="14">이웃 뒤집기 홀짝</text><g transform="translate(0,22)">${left}</g><g transform="translate(${w + 30},22)">${right}</g></svg>`;
    },
  };
}
