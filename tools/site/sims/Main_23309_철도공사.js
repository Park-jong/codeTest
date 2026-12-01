// ───────── 23309 철도 공사 ─────────
{
  const INIT = [1, 4, 9, 6, 2];
  const CMDS = [['BN', 4, 7], ['BP', 1, 3], ['CN', 6], ['CP', 9], ['BN', 6, 8]];

  SIMS['Main_23309_철도공사'] = {
    summary: `원형 노선에 역 N개가 시계 방향 순서로 있습니다. 명령 M개를 차례로 처리합니다. BN i j는 i번 역의 다음 역 번호를 출력하고 그 사이에 j번 역을, BP i j는 i번 역의 이전 역 번호를 출력하고 그 사이에 j번 역을 세웁니다. CN i, CP i는 i번 역의 다음·이전 역을 폐쇄하고 그 번호를 출력합니다.`,
    idea: `역 번호로 바로 찾아갈 수 있게 번호 크기의 배열에 노드를 두고, 각 노드가 이전·다음 노드를 가리키는 원형 이중 연결 리스트를 만듭니다. 그러면 역을 세우거나 폐쇄할 때 주변 포인터 몇 개만 바꾸면 되어 명령 하나가 O(1)입니다.`,
    input: `${INIT.length} ${CMDS.length}\n${INIT.join(' ')}\n${CMDS.map(c => c.join(' ')).join('\n')}`,
    output: '9\n2\n2\n7\n3',
    inputNote: `역 1, 4, 9, 6, 2가 원형으로 이어져 있습니다(2 다음은 다시 1). 명령마다 노선이 어떻게 바뀌는지 따라갑니다.`,
    ranges: [[17, 122]],
    legend: [['front', '명령의 기준 역 i'], ['done', '새로 세운 역'], ['curn', '출력하는 역'], ['tree', '시계 방향 다음 역']],
    gen() {
      const nx = {}, pv = {};
      INIT.forEach((v, i) => { nx[v] = INIT[(i + 1) % INIT.length]; pv[v] = INIT[(i - 1 + INIT.length) % INIT.length]; });
      let head = INIT[0];
      const ring = () => { const r = [head]; for (let v = nx[head]; v !== head; v = nx[v]) r.push(v); return r; };
      const rec = recorder();
      const out = [];
      const st = { ring: ring(), cur: null, nw: null, res: null, gone: null };
      const vars = () => [['출력', listText(out, 6)]];
      rec.push(33, `처음 노선입니다. 각 역은 이전 역과 다음 역을 가리킵니다.`, st, vars());
      for (const [c, i, j] of CMDS) {
        let res, msg, line;
        if (c === 'BN') { res = nx[i]; nx[j] = nx[i]; pv[j] = i; pv[nx[i]] = j; nx[i] = j; line = 42; msg = `BN ${i} ${j}: ${i}번 다음 역 ${J(res, '을/를')} 출력하고, 그 사이에 ${j}번 역을 세웁니다.`; }
        else if (c === 'BP') { res = pv[i]; pv[j] = pv[i]; nx[j] = i; nx[pv[i]] = j; pv[i] = j; line = 48; msg = `BP ${i} ${j}: ${i}번 이전 역 ${J(res, '을/를')} 출력하고, 그 사이에 ${j}번 역을 세웁니다.`; }
        else { res = c === 'CN' ? nx[i] : pv[i]; nx[pv[res]] = nx[res]; pv[nx[res]] = pv[res]; if (head === res) head = nx[res]; line = c === 'CN' ? 53 : 58; msg = `${c} ${i}: ${i}번의 ${c === 'CN' ? '다음' : '이전'} 역 ${J(res, '을/를')} 폐쇄하고 출력합니다. 양옆 역끼리 서로를 가리키게 바꿉니다.`; }
        out.push(res);
        Object.assign(st, { ring: ring(), cur: i, nw: c[0] === 'B' ? j : null, res: c[0] === 'B' ? res : null });
        rec.push(line, msg, st, vars());
      }
      Object.assign(st, { cur: null, nw: null, res: null });
      rec.push(64, `명령마다 출력한 ${out.join(', ')}${J(out[out.length - 1], '은/는').slice(-1)} 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, n = s.ring.length, cx = 250, cy = 150, R = 110;
      const pos = s.ring.map((_, k) => [cx + R * Math.sin(2 * Math.PI * k / n), cy - R * Math.cos(2 * Math.PI * k / n)]);
      const edges = s.ring.map((_, k) => ({ u: k, v: (k + 1) % n, dir: true, cls: 'tree' }));
      return graphSvg(pos, edges, k => { const v = s.ring[k]; return { label: v, cls: v === s.nw ? 'done' : v === s.cur ? 'front' : v === s.res ? 'curn' : '' }; }, 300);
    },
  };
}
