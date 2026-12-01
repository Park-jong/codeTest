// ───────── 12919 A와 B 2 ─────────
{
  const S = 'A', T = 'BAABAB';

  SIMS['Main_12919_A와B2'] = {
    summary: `A와 B로만 된 문자열 S, T가 주어집니다. 문자열 뒤에 A를 붙이거나, 뒤에 B를 붙이고 문자열을 뒤집는 두 연산만으로 S를 T로 만들 수 있으면 1, 없으면 0을 출력합니다.`,
    idea: `S에서 앞으로 만들어 가면 경우가 너무 많으므로 T에서 거꾸로 되돌립니다. 끝 글자가 A면 그 A를 뗀 문자열이 직전 상태일 수 있고, 첫 글자가 B면(뒤집기 전 끝에 붙인 B) 뒤집은 뒤 마지막 글자를 뗀 문자열이 직전 상태일 수 있습니다. 이렇게 길이를 하나씩 줄이는 BFS를 하다가 S가 나오면 1입니다.`,
    input: `${S}\n${T}`,
    output: '1',
    inputNote: `S = ${S}, T = ${T}입니다. T의 끝 글자 B, 첫 글자 B를 보고 되돌릴 수 있는 쪽으로만 가지를 뻗습니다.`,
    ranges: [[13, 55]],
    legend: [['cur', '지금 꺼낸 문자열'], ['vis', '이미 꺼내 본 문자열'], ['path', 'S로 되돌아간 경로']],
    gen() {
      const items = [{ s: T, par: -1, st: '', how: '' }];
      let head = 0, result = 0;
      const rec = recorder();
      const st = { items: [] };
      const vars = () => [['큐 크기', items.length - head], ['result', result]];
      const snap = (line, msg) => { st.items = items.map(o => ({ s: o.s, st: o.st })); rec.push(line, msg, st, vars()); };
      snap(16, `T = ${T}에서 시작해 거꾸로 되돌립니다.`);
      outer: while (head < items.length) {
        const k = head++, c = items[k], parts = [];
        c.st = 'cur';
        const ops = [[c.s.endsWith('B') ? null : c.s.slice(0, -1), '끝의 A 떼기', 22, 'B로 끝나 A를 뗄 수 없음'], [c.s[0] === 'A' ? null : [...c.s].reverse().join('').slice(0, -1), '뒤집고 끝 글자 떼기', 31, 'A로 시작해 뒤집기 전으로 갈 수 없음']];
        for (const [ns, name, line, no] of ops) {
          if (!ns) { parts.push(no); continue; }
          items.push({ s: ns, par: k, st: '', how: name });
          if (ns === S) {
            result = 1;
            for (let p = items.length - 1; p >= 0; p = items[p].par) items[p].st = 'path';
            snap(line - 1 + 3, `${c.s}에서 ${name} → ${ns}. S와 같아졌으므로 1을 출력합니다. 실제 실행 결과와 같습니다.`);
            break outer;
          }
          parts.push(`${name} → ${ns}`);
        }
        snap(19, `${c.s}${J(c.s, '을/를').slice(-1)} 꺼냅니다. ${parts.join(', ')}.`);
        c.st = 'vis';
      }
      return rec.frames;
    },
    draw(f) {
      const s = f.s, RH = 44, OX = 50;
      const rows = {}; s.items.forEach(o => { (rows[o.s.length] = rows[o.s.length] || []).push(o); });
      const lens = Object.keys(rows).map(Number).sort((a, b) => b - a);
      const CW = 22 + T.length * 14;
      let o = '';
      lens.forEach((len, r) => {
        const y = 10 + r * RH;
        o += `<text class="cn" x="${OX - 8}" y="${y + 23}" text-anchor="end">길이 ${len}</text>`;
        rows[len].forEach((it, c) => { o += `<g class="ac ${it.st}"><rect x="${OX + c * CW + 2}" y="${y}" width="${CW - 4}" height="${RH - 8}" rx="8"/><text x="${OX + c * CW + CW / 2}" y="${y + 23}" text-anchor="middle" style="font-size:14px">${it.s}</text></g>`; });
      });
      const W = OX + Math.max(...lens.map(l => rows[l].length)) * CW + 10;
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(W, 320)} ${lens.length * RH + 14}" role="img" aria-label="거꾸로 되돌린 문자열">${o}</svg>`;
    },
  };
}
