// ───────── 16934 게임 닉네임 ─────────
{
  const NAMES = ['cat', 'car', 'cart', 'dog', 'cat'];
  // 트라이 노드 (접두사 → 그림 위치)
  const NODE = { '': [250, 30], c: [150, 90], ca: [150, 150], cat: [90, 210], car: [210, 210], cart: [210, 270], d: [380, 90], do: [380, 150], dog: [380, 210] };
  const KEYS = Object.keys(NODE);

  SIMS['Main_16934_게임닉네임'] = {
    summary: `유저가 가입한 순서대로 닉네임이 주어질 때, 이전 닉네임들의 접두사가 아닌 가장 짧은 접두사를 별칭으로 정합니다. 그런 접두사가 없으면 같은 닉네임이 처음이면 닉네임 그대로, 두 번째부터는 뒤에 순번을 붙입니다.`,
    idea: `지금까지 나온 닉네임을 트라이에 넣어 둡니다. 새 닉네임을 넣으면서 처음으로 새 노드를 만드는 순간의 접두사가 별칭입니다. 끝까지 새 노드가 없으면(이미 나온 닉네임이나 그 접두사) 닉네임별 등장 횟수 맵으로 순번을 붙입니다.`,
    input: `${NAMES.length}\n${NAMES.join('\n')}`,
    output: 'c\ncar\ncart\nd\ncat2',
    inputNote: `cat 다음 car는 c, ca가 이미 있어서 car가 되고, cart는 car까지 이미 있어서 cart가 됩니다. 두 번째 cat은 같은 닉네임이 다시 나와 cat2입니다.`,
    ranges: [[14, 53]],
    legend: [['tree', '이번 닉네임이 지나간 길'], ['path', '이번에 새로 만든 노드'], ['done', '트라이에 있는 노드']],
    gen() {
      const made = new Set(['']), count = new Map();
      const st = { made: [''], path: [], fresh: [], out: [] };
      const rec = recorder();
      const vars = () => [['별칭', st.out.join(', ') || '-']];
      NAMES.forEach(name => {
        const path = [], fresh = [];
        let alias = null;
        if (!count.has(name)) {
          for (let i = 1; i <= name.length; i++) { const p = name.slice(0, i); path.push(p); if (!made.has(p)) { made.add(p); fresh.push(p); if (alias == null) alias = p; } }
          if (alias == null) alias = name;
          count.set(name, 1);
        } else { const c = count.get(name) + 1; count.set(name, c); alias = name + c; for (let i = 1; i <= name.length; i++) path.push(name.slice(0, i)); }
        st.out.push(alias);
        Object.assign(st, { made: [...made], path, fresh });
        rec.push(count.get(name) > 1 ? 23 : 45, count.get(name) > 1 ? `"${name}"는 이미 가입한 닉네임이라 ${count.get(name)}번째입니다. 별칭은 "${alias}".` : `"${name}"를 트라이에 넣습니다. ${fresh.length ? `처음 새로 만든 노드가 "${fresh[0]}"라서 별칭은 "${alias}"입니다.` : `새 노드가 없어 별칭은 닉네임 그대로입니다.`}`, st, vars());
      });
      st.path = []; st.fresh = [];
      rec.push(25, `별칭 ${J(st.out.join(', '), '이/가')} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, pos = KEYS.map(k => NODE[k]);
      const edges = KEYS.slice(1).filter(k => s.made.includes(k)).map(k => ({ u: KEYS.indexOf(k.slice(0, -1)), v: KEYS.indexOf(k), cls: s.path.includes(k) ? 'tree' : '' }));
      return graphSvg(pos, edges, i => {
        const k = KEYS[i];
        if (!s.made.includes(k)) return { label: '', cls: 'faded' };
        return { label: k === '' ? '·' : k.slice(-1), cls: s.fresh.includes(k) ? 'goal' : s.path.includes(k) ? 'cur' : 'done' };
      }, 300).replace(/<g class="an faded">.*?<\/g>/g, '');
    },
  };
}
