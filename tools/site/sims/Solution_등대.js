// ───────── 등대 ─────────
{
  const N = 8, LH = [[1, 2], [2, 3], [3, 4], [3, 5], [5, 6], [6, 7], [6, 8]];
  const POS = [[40, 150], [115, 150], [190, 150], [190, 250], [265, 150], [340, 150], [420, 80], [420, 220]];

  SIMS['Solution_등대'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/133500',
    summary: `등대 n개가 n-1개의 뱃길로 이어진 트리입니다. 모든 뱃길의 양 끝 중 적어도 하나는 켜져 있도록 할 때, 켜 두어야 하는 등대의 최소 개수를 구합니다.`,
    idea: `잎(연결이 하나뿐인 등대)은 끄고 그 이웃을 켜는 것이 항상 손해가 아닙니다. 잎부터 큐에 넣고 하나씩 떼어 내며, 꺼진 등대의 이웃은 켜고 이웃의 남은 연결 수를 줄입니다. 연결이 하나만 남은 이웃은 새 잎이 되어 큐에 들어갑니다. 마지막에 양쪽이 모두 꺼진 뱃길이 남으면 하나를 더 켭니다.`,
    call: `new Solution_등대().solution(${N}, new int[][]{${LH.map(e => `{${e.join(', ')}}`).join(', ')}})`,
    input: `n = ${N}\nlighthouse = [${LH.map(e => `[${e.join(', ')}]`).join(', ')}]`,
    output: '3',
    inputNote: `1-2-3-5-6으로 이어진 길에 4번, 7번, 8번 잎이 붙어 있습니다. 2, 3, 6번을 켜면 모든 뱃길이 안전합니다.`,
    ranges: [[26, 58]],
    legend: [['path', '켜진 등대'], ['cur', '지금 떼어 내는 등대'], ['front', '큐에 있는 등대 (위 숫자 = 남은 연결)']],
    gen() {
      const nx = Array.from({ length: N }, () => []), link = Array(N).fill(0), light = Array(N).fill(false), vis = Array(N).fill(false), done = Array(N).fill(false);
      for (const [a, b] of LH) { nx[a - 1].push(b - 1); link[a - 1]++; nx[b - 1].push(a - 1); link[b - 1]++; }
      const q = [], st = { link, light, vis, done, cur: -1, q };
      const rec = recorder();
      const vars = () => [['큐', q.length ? q.map(i => i + 1).join(' ') : '비어 있음'], ['켜진 등대', light.map((l, i) => l ? i + 1 : 0).filter(Boolean).join(', ') || '없음']];
      for (let i = 0; i < N; i++) if (link[i] === 1) { q.push(i); vis[i] = true; }
      rec.push(30, `연결이 하나뿐인 잎 ${q.map(i => i + 1).join(', ')}번을 큐에 넣습니다. 처음에는 모든 등대가 꺼져 있습니다.`, st, vars());
      while (q.length) {
        const u = q.shift(); st.cur = u;
        const changed = [], fresh = [];
        for (const v of nx[u]) {
          if (vis[v]) continue;
          const was = light[v]; light[v] = light[v] || !light[u]; if (!was && light[v]) changed.push(v + 1);
          link[v]--; if (link[v] === 1) { q.push(v); vis[v] = true; fresh.push(v + 1); }
        }
        const nb = nx[u].filter(v => !done[v]).map(v => v + 1);
        rec.push(38, `${u + 1}번(${light[u] ? '켜짐' : '꺼짐'})을 떼어 냅니다. ${changed.length ? `꺼진 등대 옆이라 ${changed.join(', ')}번을 켭니다. ` : light[u] ? `${u + 1}번이 켜져 있어 이웃은 켤 필요가 없습니다. ` : nb.length ? `이웃 ${nb.join(', ')}번은 이미 켜져 있습니다. ` : '남은 이웃이 없습니다. '}${fresh.length ? `연결이 하나 남은 ${fresh.join(', ')}번이 새 잎이 되어 큐에 들어갑니다.` : ''}`, st, vars());
        done[u] = true;
      }
      st.cur = -1;
      const cnt = light.filter(Boolean).length, extra = LH.filter(([a, b]) => !light[a - 1] && !light[b - 1]).length;
      rec.push(56, `켜진 등대는 ${cnt}개이고, 양쪽이 모두 꺼진 뱃길은 ${extra}개라 더 켤 필요가 없습니다. 반환값 ${cnt + extra}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return graphSvg(POS, LH.map(([a, b]) => ({ u: a - 1, v: b - 1, cls: s.light[a - 1] || s.light[b - 1] ? 'tree' : '' })), i => ({
        label: `${i + 1}`,
        cls: i === s.cur ? 'cur' : s.light[i] ? 'goal' : s.q.includes(i) ? 'front' : s.done[i] ? 'faded' : '',
        badge: s.done[i] || i === s.cur ? null : `${s.link[i]}`,
      }), 300);
    },
  };
}
