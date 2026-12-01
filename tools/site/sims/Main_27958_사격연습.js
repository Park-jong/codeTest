// ───────── 27958 사격 연습 ─────────
{
  const N = 4, K = 3, BOARD = [[0, 0, 0, 0], [0, 9, 0, 0], [12, 0, 0, 0], [0, 0, 5, 0]], POW = [9, 2, 3];

  SIMS['Main_27958_사격연습'] = {
    summary: `N×N 보드에 표적이 있고, 총알 K개를 차례로 쏩니다. 총알은 고른 행의 왼쪽부터 날아가 처음 만나는 표적의 체력을 공격력만큼 깎습니다. 체력이 0 이하가 되면 초기 체력만큼 점수를 얻고, 상하좌우 빈 칸에 체력 1/4짜리 새 표적이 생깁니다. 10 이상인 보너스 표적은 맞히기만 하면 그 값만큼 점수를 얻고 새 표적은 생기지 않습니다. 얻을 수 있는 최대 점수를 구합니다.`,
    idea: `K가 5 이하, N이 8 이하라 매 총알마다 어느 행에 쏠지 N가지를 모두 해 보는 DFS(최대 8⁵가지)로 충분합니다. 쏘기 전에 맞을 표적과 상하좌우 칸 값을 저장해 두고, 쏜 결과로 다음 총알을 재귀 호출한 뒤 저장해 둔 값으로 보드를 되돌립니다. board는 현재 체력, scores는 초기 체력(얻을 점수)을 따로 들고 있습니다.`,
    input: `${N}\n${K}\n${BOARD.map(r => r.join(' ')).join('\n')}\n${POW.join(' ')}`,
    output: '23',
    inputNote: `공격력 9, 2, 3 총알 3개입니다. 9짜리 표적을 첫 총알로 부수면 상하좌우에 체력 2짜리 표적 4개가 생겨, 공격력 2 총알로 그중 하나를 더 부술 수 있습니다. 보너스 12는 어느 총알로든 맞힐 수 있으니 마지막에 쏩니다.`,
    ranges: [[32, 33], [38, 128]],
    legend: [['cur', '총알이 맞힌 표적'], ['pathsoft', '총알이 지나간 칸'], ['fresh', '새로 생긴 표적'], ['dead', '부서진 표적'], ['path', '보너스 표적 (★)']],
    gen() {
      const board = BOARD.map(r => r.slice()), scores = BOARD.map(r => r.slice());
      const rec = recorder();
      let max = 0, leaves = 0;
      const st = { board: board.map(r => r.slice()), scores: scores.map(r => r.slice()), shots: [], hit: null, row: -1, fresh: [], dead: null, score: 0 };
      const vars = () => [['쏜 행', st.shots.length ? st.shots.map(r => r + 1).join(' → ') : '-'], ['점수', st.score], ['max', max]];
      const snap = (o) => Object.assign(st, { board: board.map(r => r.slice()), scores: scores.map(r => r.slice()), hit: null, row: -1, fresh: [], dead: null, hitY: null }, o);
      rec.push(32, `총알 ${K}개(공격력 ${POW.join(', ')})를 쏠 행을 매번 ${N}가지씩 모두 골라 봅니다. 모든 경우(${N ** K}가지) 중 최댓값이 바뀌는 순간을 먼저 보여 줍니다.`, st, vars());

      // 한 발 쏘기: Java의 한 반복과 같은 동작. 되돌리기용 저장값과 결과를 돌려줌
      const shoot = (depth, i) => {
        let y = -1;
        for (let j = 0; j < N; j++) if (board[i][j] > 0) { y = j; break; }
        if (y === -1) return { y };
        const x = i, prev = board[x][y], prevScore = scores[x][y], save = [];
        const nb = [[x - 1, y], [x + 1, y], [x, y - 1], [x, y + 1]].filter(([a, b]) => a >= 0 && a < N && b >= 0 && b < N);
        nb.forEach(([a, b]) => save.push([a, b, board[a][b], scores[a][b]]));
        const fresh = [];
        let kill = false, gain = 0;
        if (board[x][y] <= POW[depth] || scores[x][y] >= 10) {
          kill = true; gain = prevScore;
          board[x][y] = 0; scores[x][y] = 0;
          if (prevScore < 10) nb.forEach(([a, b]) => { if (board[a][b] === 0) { board[a][b] = scores[a][b] = Math.floor(prev / 4); if (board[a][b] > 0) fresh.push([a, b]); } });
        } else board[x][y] -= POW[depth];
        const undo = () => { save.forEach(([a, b, v, s]) => { board[a][b] = v; scores[a][b] = s; }); board[x][y] = prev; scores[x][y] = prevScore; };
        return { y, x, prev, prevScore, kill, gain, fresh, undo };
      };

      const path = [];
      let best = null;
      const dfs = (depth, score) => {
        if (depth === K) {
          leaves++;
          if (score > max) {
            max = score; best = path.slice();
            snap({ shots: path.slice(), score });
            rec.push(40, `${leaves}번째로 끝까지 쏜 경우: ${path.map(r => `${r + 1}행`).join(' → ')} 순서로 ${score}점입니다. 최댓값을 ${J(score, '으로/로')} 바꿉니다.`, st, vars());
          }
          return;
        }
        for (let i = 0; i < N; i++) {
          path.push(i);
          const r = shoot(depth, i);
          if (r.y === -1) dfs(depth + 1, score);
          else { dfs(depth + 1, score + r.gain); r.undo(); }
          path.pop();
        }
      };
      dfs(0, 0);

      // 가장 좋은 순서를 처음부터 다시 따라가며 한 발씩 보여 줌
      snap({ shots: [], score: 0 });
      rec.push(39, `모든 경우를 확인했습니다. 가장 좋은 순서(${best.map(r => `${r + 1}행`).join(' → ')})를 처음부터 한 발씩 다시 따라가 봅니다.`, st, vars());
      let score = 0;
      best.forEach((i, depth) => {
        const r = shoot(depth, i);
        const shots = best.slice(0, depth + 1);
        if (r.y === -1) { snap({ shots, score, row: i }); rec.push(65, `${depth + 1}번째 총알(공격력 ${POW[depth]})을 ${i + 1}행에 쏘지만 표적이 없어 그냥 지나갑니다.`, st, vars()); return; }
        score += r.gain;
        let msg, line;
        if (!r.kill) { msg = `${depth + 1}번째 총알(공격력 ${POW[depth]})이 ${i + 1}행 ${r.y + 1}열 표적(체력 ${r.prev})에 맞아 체력이 ${board[r.x][r.y]} 남습니다. 점수는 그대로입니다.`; line = 107; }
        else if (r.prevScore >= 10) { msg = `${depth + 1}번째 총알이 ${i + 1}행 ${r.y + 1}열의 보너스 표적 ${J(r.prevScore, '을/를')} 맞혀 공격력과 상관없이 ${r.prevScore}점을 얻습니다. 보너스 표적은 새 표적을 만들지 않습니다.`; line = 105; }
        else { msg = `${depth + 1}번째 총알(공격력 ${POW[depth]})이 ${i + 1}행 ${r.y + 1}열 표적(체력 ${r.prev})을 부숴 초기 체력 ${r.prevScore}점을 얻습니다. ${r.fresh.length ? `상하좌우 빈 칸 ${r.fresh.length}곳에 체력 ${Math.floor(r.prev / 4)}짜리 새 표적이 생깁니다.` : `1/4이 0이라 새 표적은 생기지 않습니다.`}`; line = 105; }
        snap({ shots, score, row: i, hit: r.kill ? null : [r.x, r.y], dead: r.kill ? [r.x, r.y] : null, hitBonus: r.prevScore >= 10, fresh: r.fresh, hitY: r.y });
        rec.push(line, msg, st, vars());
      });
      snap({ shots: best, score: max });
      rec.push(33, `${K}발을 모두 쏘아 얻을 수 있는 최대 점수는 ${max}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return gridSvg(N, N, k => {
        const r = Math.floor(k / N), c = k % N, v = s.board[r][c];
        const at = p => p && p[0] === r && p[1] === c;
        const on = a => a.some(([x, y]) => x === r && y === c);
        const bonus = v > 0 && s.scores[r][c] >= 10;
        let cls = '';
        if (at(s.hit) || at(s.dead)) cls = at(s.dead) ? 'dead' : 'cur';
        else if (on(s.fresh)) cls = 'fresh';
        else if (r === s.row && c < (s.hitY ?? N)) cls = 'pathsoft';
        else if (bonus) cls = 'path';
        return { cls, t: v > 0 ? v : at(s.dead) ? '✕' : '', corner: bonus ? '★' : null };
      });
    },
  };
}
