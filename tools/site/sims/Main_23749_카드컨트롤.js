// ───────── 23749 카드컨트롤 ─────────
{
  const DECK = ['X', 'X', 'O', 'O'], M = DECK.length;
  const toBits = a => a.reduce((c, v, i) => v === 'O' ? c | 1 << i : c, 0);
  const toArr = c => [...Array(M)].map((_, i) => c >> i & 1 ? 'O' : 'X');
  const score = c => { let x = 0, y = 0; for (let i = 0; i < M; i += 2) { const p = c >> i & 1, q = c >> (i + 1) & 1; if (p && !q) x++; if (!p && q) y++; } return [x, y]; };
  const ins = (c, k) => { let r = 0; for (let i = 0; i < M; i++) { const b = c >> i & 1; if (i < k) r |= b << (i + 1); else if (i === k) r |= b; else r |= b << i; } return r; };

  SIMS['Main_23749_카드컨트롤'] = {
    summary: `O 카드 N장과 X 카드 N장이 쌓여 있고, 준석이와 수현이가 위에서부터 한 장씩 번갈아 가져가 두 장을 비교합니다(O를 가진 쪽이 1점). 준석이가 카드 하나를 빼서 맨 위에 올리는 조작으로 이기려면 최소 몇 번 조작해야 하는지 구합니다.`,
    idea: `카드 배치를 비트(위에서 i번째가 O면 i번 비트 1)로 나타내면 상태는 최대 2^10개뿐입니다. 처음 배치에서 BFS로 "i번째 카드를 맨 위로" 조작을 한 번씩 해 보며, 준석이가 이기는 배치가 처음 나오는 조작 횟수가 답입니다.`,
    input: `${M / 2}\n${DECK.join(' ')}`,
    output: '3',
    inputNote: `X X O O면 첫 판은 비기고 둘째 판도 비겨서 준석이가 이기지 못합니다. 짝이 맞는 위치로 O를 옮기는 데 세 번이 필요합니다.`,
    ranges: [[23, 24], [29, 49]],
    legend: [['cur', '큐에서 꺼낸 배치'], ['path', '준석이가 이기는 배치'], ['vis', '새로 넣은 배치']],
    gen() {
      const start = toBits(DECK), used = new Set([start]), q = [[start, 0]];
      const st = { cur: null, kids: [] };
      const rec = recorder();
      const vars = () => [['큐', q.map(([c, d]) => `${toArr(c).join('')}(${d})`).join(' ') || '비어 있음']];
      const [a0, b0] = score(start);
      rec.push(36, `처음 배치 ${DECK.join(' ')}: 준석 ${a0}점, 수현 ${b0}점이라 이기지 못합니다. 이 배치부터 BFS를 시작합니다.`, st, vars());
      while (q.length) {
        const [c, d] = q.shift(); st.cur = [c, d]; st.kids = [];
        for (let i = 1; i < M; i++) {
          const nx = ins(c, i);
          if (used.has(nx)) { st.kids.push({ i, c: nx, seen: true }); continue; }
          const [x, y] = score(nx);
          st.kids.push({ i, c: nx, x, y, win: x > y });
          if (x > y) { rec.push(43, `${toArr(c).join(' ')}(조작 ${d}번)에서 ${i + 1}번째 카드를 맨 위로 올리면 ${toArr(nx).join(' ')}: 준석 ${x}점, 수현 ${y}점으로 이깁니다. 답은 ${d + 1}번입니다.`, st, vars()); rec.push(24, `출력 ${d + 1}이 실제 실행 결과와 같습니다.`, st, vars()); return rec.frames; }
          q.push([nx, d + 1]); used.add(nx);
        }
        const fresh = st.kids.filter(k => !k.seen);
        rec.push(44, `${toArr(c).join(' ')}(조작 ${d}번)에서 2~${M}번째 카드를 하나씩 맨 위로 올려 봅니다. ${fresh.length ? `새 배치 ${fresh.map(k => toArr(k.c).join('')).join(', ')}은 아직 이기지 못해 큐에 넣습니다.` : '모두 이미 본 배치입니다.'}`, st, vars());
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 32;
      const cards = (x, y, c, cls) => toArr(c).map((v, i) => `<g class="ac ${cls}"><rect x="${x + i * S}" y="${y}" width="${S - 4}" height="${S + 4}" rx="5"/><text x="${x + i * S + (S - 4) / 2}" y="${y + 23}" text-anchor="middle" style="font-size:14px">${v}</text></g>`).join('');
      let o = `<text class="cap" x="4" y="16">${s.cur ? `꺼낸 배치 (조작 ${s.cur[1]}번)` : '처음 배치'}</text>`;
      o += cards(4, 26, s.cur ? s.cur[0] : toBits(DECK), 'cur');
      o += `<text class="cn" x="4" y="84">← 위</text>`;
      const RX = 4 + M * S + 40;
      o += `<text class="cap" x="${RX}" y="16">한 번 더 조작</text>`;
      s.kids.forEach((k, q) => {
        const y = 26 + q * 46;
        o += `<text class="cn" x="${RX}" y="${y + 22}">${k.i + 1}번째 → 맨 위</text>` + cards(RX + 96, y, k.c, k.win ? 'path' : k.seen ? 'blank' : 'vis');
        o += `<text class="cn" x="${RX + 96 + M * S + 8}" y="${y + 22}">${k.seen ? '이미 본 배치' : `준석 ${k.x} : ${k.y} 수현`}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${RX + 96 + M * S + 110} ${Math.max(96, 30 + s.kids.length * 46)}" role="img" aria-label="카드 배치">${o}</svg>`;
    },
  };
}
