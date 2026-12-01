// ───────── 20055 컨베이어 벨트 위의 로봇 ─────────
{
  const N = 4, K = 3, BELT = [2, 1, 3, 2, 1, 2, 3, 1];

  SIMS['Main_20055_컨베이어벨트위의로봇'] = {
    summary: `길이 2N의 컨베이어 벨트가 위 N칸, 아래 N칸으로 둘러져 돌고, 칸마다 내구도가 있습니다. 매 단계 ① 벨트가 로봇과 함께 한 칸 회전하고 ② 먼저 올라간 로봇부터 앞 칸이 비어 있고 내구도가 남아 있으면 한 칸 이동하며 ③ 올리는 위치의 내구도가 남아 있으면 로봇을 올립니다. 로봇이 올라가거나 이동한 칸은 내구도가 1 줄고, 내리는 위치에 닿은 로봇은 바로 내립니다. 내구도 0인 칸이 K개 이상이 되면 멈출 때, 몇 번째 단계였는지 구합니다.`,
    idea: `벨트 배열을 실제로 돌리지 않고 "지금 올리는 위치에 있는 칸의 번호(beltStartIndex)"만 하나 줄여 회전을 표현합니다. 위쪽 i번째 칸은 (beltStartIndex + i) % 2N번 칸입니다. 로봇 이동은 내리는 위치에 가까운 칸부터(i = N-1 → 1) 확인해야 먼저 올라간 로봇이 먼저 움직이고, 회전과 이동 뒤에는 내리는 위치의 로봇을 지웁니다.`,
    input: `${N} ${K}\n${BELT.join(' ')}`,
    output: '5',
    inputNote: `N = 4라 위쪽 4칸, 아래쪽 4칸이고 내구도 0인 칸이 3개가 되면 멈춥니다.`,
    ranges: [[27, 67]],
    legend: [['fresh', '로봇이 있는 칸'], ['dead', '내구도가 0인 칸'], ['cur', '이번에 내구도가 줄어든 칸']],
    gen() {
      const b = BELT.slice(), u = Array(2 * N).fill(false);
      let s = 0, cnt = 0;
      const g = i => (s + i) % (2 * N);
      const rec = recorder();
      const st = { b: b.slice(), u: u.slice(), s, hit: [], step: 0 };
      const vars = () => [['단계', st.step], ['beltStartIndex', st.s], ['내구도 0인 칸', cnt]];
      const snap = (line, msg, hit = []) => { Object.assign(st, { b: b.slice(), u: u.slice(), s, hit }); rec.push(line, msg, st, vars()); };
      snap(27, `처음 벨트입니다. 위 왼쪽 칸이 올리는 위치, 위 오른쪽 칸이 내리는 위치이고 칸 안 숫자가 내구도입니다.`);
      let step = 0;
      while (cnt < K) {
        step++; st.step = step;
        s--; if (s < 0) s = 2 * N - 1;
        const off = u[g(N - 1)]; u[g(N - 1)] = false;
        snap(30, `${step}단계 ①: 벨트가 한 칸 돌아 beltStartIndex가 ${J(s, "이/가")} 됩니다.${off ? ' 내리는 위치에 온 로봇은 내립니다.' : ''}`);
        const moved = [], hit = [];
        for (let i = N - 1; i > 0; i--) {
          if (!u[g(i)] && u[g(i - 1)] && b[g(i)] > 0) { u[g(i)] = true; u[g(i - 1)] = false; if (--b[g(i)] === 0) cnt++; moved.push(i); hit.push(g(i)); }
        }
        const off2 = u[g(N - 1)]; u[g(N - 1)] = false;
        snap(48, `${step}단계 ②: ${moved.length ? `위쪽 ${moved.map(i => `${i - 1}→${i}`).join(', ')}번 자리로 로봇이 한 칸씩 이동합니다${off2 ? '(내리는 위치에 닿은 로봇은 내림)' : ''}.` : '앞 칸이 막혀 있거나 내구도가 없어 움직이는 로봇이 없습니다.'}`, hit);
        if (b[s] > 0) {
          if (--b[s] === 0) cnt++;
          u[s] = true;
          snap(59, `${step}단계 ③: 올리는 위치의 내구도가 남아 있어 로봇을 올립니다. 내구도 0인 칸은 ${cnt}개입니다.`, [s]);
        } else snap(59, `${step}단계 ③: 올리는 위치의 내구도가 0이라 로봇을 올리지 못합니다.`);
      }
      snap(34, `내구도 0인 칸이 ${cnt}개가 되어 ${step}단계에서 멈추고, 실제 실행 결과와 같습니다.`);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, OX = 20, OY = 26;
      let o = '';
      for (let i = 0; i < 2 * N; i++) {
        const top = i < N, col = top ? i : 2 * N - 1 - i, x = OX + col * S, y = OY + (top ? 0 : S + 20);
        const idx = (s.s + i) % (2 * N), cls = s.b[idx] === 0 ? 'dead' : s.hit.includes(idx) ? 'cur' : s.u[idx] ? 'fresh' : '';
        o += `<g class="ac ${cls}"><rect x="${x + 2}" y="${y}" width="${S - 4}" height="${S - 4}" rx="8"/><text x="${x + S / 2}" y="${y + S / 2 + 3}" text-anchor="middle">${s.b[idx]}</text>`;
        if (s.u[idx]) o += `<text class="cn" x="${x + S / 2}" y="${y + 14}" text-anchor="middle">로봇</text>`;
        o += `<text class="cn" x="${x + S - 7}" y="${y + S - 9}" text-anchor="end">#${idx}</text></g>`;
      }
      o += `<text class="cn" x="${OX + S / 2}" y="${OY - 8}" text-anchor="middle">올리는 위치</text><text class="cn" x="${OX + (N - 0.5) * S}" y="${OY - 8}" text-anchor="middle">내리는 위치</text>`;
      o += `<text class="cn" x="${OX + N * S / 2}" y="${OY + S + 12}" text-anchor="middle">위쪽은 → 방향, 아래쪽은 ← 방향으로 돕니다</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${OX * 2 + N * S} ${OY + 2 * S + 30}" role="img" aria-label="컨베이어 벨트">${o}</svg>`;
    },
  };
}
