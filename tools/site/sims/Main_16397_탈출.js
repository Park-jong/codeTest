// ───────── 16397 탈출 ─────────
{
  const NN = 7, T = 10, G = 12;
  const typeTwo = x => { const n = x * 2; if (n === 0) return 0; if (n >= 100000) return 100000; return n - 10 ** (String(n).length - 1); };

  SIMS['Main_16397_탈출'] = {
    summary: `LED에 수 N이 떠 있고 버튼이 두 개 있습니다. A는 수를 1 늘리고, B는 수를 2배 한 뒤 0이 아닌 가장 높은 자릿수를 1 줄입니다. 수가 99999를 넘으면 실패합니다. 버튼을 최대 T번 눌러 G를 만들 때 최소 횟수를 구하고, 불가능하면 ANG를 출력합니다.`,
    idea: `각 수를 정점, 버튼 한 번을 간선으로 보고 N에서 BFS를 합니다. 큐에서 꺼낸 수가 G면 그때의 횟수가 최소이고, 아직 T번 미만으로 눌렀을 때만 A, B를 누른 수를 큐에 넣습니다. 이미 방문한 수는 다시 보지 않습니다.`,
    input: `${NN} ${T} ${G}`,
    output: '5',
    inputNote: `7에서 12를 만듭니다. A만 누르면 5번이 걸리는데, B를 써도 더 빨라지지 않아 답은 5입니다.`,
    ranges: [[17, 67]],
    legend: [['cur', '지금 꺼낸 수'], ['vis', '이미 꺼내 본 수'], ['gone', '이미 방문해 건너뛴 수'], ['path', '찾은 최단 경로']],
    gen() {
      const items = [{ num: NN, stage: 0, st: '', par: -1 }], vis = new Set();
      let head = 0, ans = -1;
      const rec = recorder();
      const st = { items: [], how: [] };
      const vars = () => [['큐 크기', items.length - head], ['결과', ans < 0 ? '-' : ans]];
      const snap = (line, msg) => { st.items = items.map(o => ({ num: o.num, stage: o.stage, st: o.st })); rec.push(line, msg, st, vars()); };
      snap(18, `처음 수 ${J(NN, '을/를')} 0번 누른 상태로 큐에 넣습니다.`);
      while (head < items.length) {
        const k = head++, c = items[k];
        if (c.num === G) {
          ans = c.stage;
          const path = []; for (let p = k; p >= 0; p = items[p].par) path.push(p);
          path.forEach(p => { items[p].st = 'path'; });
          snap(24, `꺼낸 수가 목표 ${G}입니다. ${ans}번 눌렀을 때 처음 나왔으므로 최소 횟수는 ${ans}이고, 실제 실행 결과와 같습니다.`);
          break;
        }
        if (vis.has(c.num)) { c.st = 'gone'; snap(27, `${J(c.num, '은/는')} 이미 방문한 수라 건너뜁니다.`); continue; }
        vis.add(c.num);
        const a = c.num + 1, b = typeTwo(c.num), add = [], skip = [];
        if (a < 100000 && !vis.has(a) && c.stage < T) { items.push({ num: a, stage: c.stage + 1, st: '', par: k }); add.push(`A(+1) → ${a}`); } else if (vis.has(a)) skip.push(`A → ${a}`);
        if (b < 100000 && !vis.has(b) && c.stage < T) { items.push({ num: b, stage: c.stage + 1, st: '', par: k }); add.push(`B(${c.num * 2}의 맨 앞자리 -1) → ${b}`); } else if (vis.has(b)) skip.push(`B → ${b}`);
        c.st = 'cur';
        snap(34, `${J(c.num, '을/를')} 꺼냅니다(${c.stage}번 누름). ${add.length ? `${c.stage + 1}번째로 눌러 큐에 넣기: ${add.join(', ')}.` : '새로 넣을 수가 없습니다.'}${skip.length ? ` 이미 방문한 수라 넣지 않음: ${skip.join(', ')}.` : ''}`);
        c.st = 'vis';
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, CW = 56, RH = 44, OX = 70;
      const rows = []; s.items.forEach(o => { (rows[o.stage] = rows[o.stage] || []).push(o); });
      let o = '';
      rows.forEach((row, r) => {
        const y = 10 + r * RH;
        o += `<text class="cn" x="${OX - 10}" y="${y + 23}" text-anchor="end">${r}번</text>`;
        row.forEach((it, c) => { o += `<g class="ac ${it.st}"><rect x="${OX + c * CW + 2}" y="${y}" width="${CW - 4}" height="${RH - 8}" rx="8"/><text x="${OX + c * CW + CW / 2}" y="${y + 23}" text-anchor="middle">${it.num}</text></g>`; });
      });
      const W = OX + Math.max(...rows.map(r => r.length)) * CW + 10;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(W, 300)} ${rows.length * RH + 14}" role="img" aria-label="BFS 단계별 수">${o}</svg>`;
    },
  };
}
