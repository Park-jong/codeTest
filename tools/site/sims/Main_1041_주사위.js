// ───────── 1041 주사위 ─────────
{
  const N = 3, DICE = [1, 2, 3, 4, 5, 6]; // A B C D E F
  const NAMES = 'ABCDEF';
  // 전개도 위치: D 위, E A B F 가운데 줄, C 아래
  const NET = { D: [1, 0], E: [0, 1], A: [1, 1], B: [2, 1], F: [3, 1], C: [1, 2] };

  SIMS['Main_1041_주사위'] = {
    summary: `전개도로 주어진 주사위 N³개를 회전시켜 쌓아 N×N×N 정육면체를 만듭니다. 탁자에 닿는 아랫면을 뺀 다섯 면에 보이는 수의 합의 최솟값을 구합니다.`,
    idea: `정육면체에서 주사위마다 보이는 면의 수는 1개, 2개(모서리), 3개(위쪽 꼭짓점) 중 하나이고, 그 개수는 N으로 정해집니다. 마주 보는 면(A-F, B-E, C-D)은 함께 보일 수 없으니, 서로 마주 보지 않는 면 1·2·3개의 최소 합을 구해 개수만큼 곱해 더합니다. N = 1이면 가장 큰 면 하나만 바닥에 둡니다.`,
    input: `${N}\n${DICE.join(' ')}`,
    output: '69',
    inputNote: `A~F에 1~6이 적힌 주사위 27개로 3×3×3을 만듭니다. A(1), B(2), C(3)는 서로 마주 보지 않아 꼭짓점에 함께 보일 수 있습니다.`,
    ranges: [[15, 50]],
    legend: [['path', '고른 면'], ['vis', '주사위 면']],
    gen() {
      const d = DICE.slice(); [d[3], d[5]] = [d[5], d[3]];
      const idxName = ['A', 'B', 'C', 'F', 'E', 'D'];
      const st = { pick: [], text: '' };
      const rec = recorder();
      rec.push(18, `D와 F의 자리를 바꿔 배열을 A, B, C, F, E, D로 만들면, 마주 보는 면이 i와 i + 3(i % 3이 같은 칸)이 됩니다.`, st, []);
      let m1 = Infinity, p1 = [], m2 = Infinity, p2 = [], m3 = Infinity, p3 = [];
      for (let i = 0; i < 6; i++) { if (d[i] < m1) { m1 = d[i]; p1 = [i]; } for (let j = 0; j < 6; j++) { if (i % 3 === j % 3) continue; if (d[i] + d[j] < m2) { m2 = d[i] + d[j]; p2 = [i, j]; } for (let k = 0; k < 6; k++) { if (i % 3 === k % 3 || j % 3 === k % 3) continue; if (d[i] + d[j] + d[k] < m3) { m3 = d[i] + d[j] + d[k]; p3 = [i, j, k]; } } } }
      const nm = p => p.map(i => idxName[i]);
      st.pick = nm(p1); rec.push(36, `면 하나만 보이는 주사위는 가장 작은 면 ${nm(p1)}(${m1})을 보이게 합니다.`, st, [['한 면 최소', m1]]);
      st.pick = nm(p2); rec.push(41, `두 면이 보이는 주사위는 마주 보지 않는 두 면 중 ${nm(p2).join(', ')}(합 ${m2})를 보이게 합니다.`, st, [['두 면 최소', m2]]);
      st.pick = nm(p3); rec.push(44, `세 면이 보이는 주사위는 서로 마주 보지 않는 세 면 ${nm(p3).join(', ')}(합 ${m3})를 보이게 합니다.`, st, [['세 면 최소', m3]]);
      const c1 = (N - 2) * (N - 2) * 5 + (N - 2) * 4, c2 = (N - 2) * 8 + 4, c3 = 4;
      const res = c1 * m1 + c2 * m2 + c3 * m3;
      st.pick = [];
      rec.push(20, `${N}×${N}×${N}에서 한 면만 보이는 주사위 ${c1}개, 두 면 ${c2}개, 세 면 ${c3}개라 ${c1} × ${m1} + ${c2} × ${m2} + ${c3} × ${m3} = ${res}입니다. 실제 실행 결과와 같습니다.`, st, [['합', res]]);
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 64, X0 = 20, Y0 = 10;
      let o = '';
      Object.entries(NET).forEach(([n, [cx, cy]]) => {
        const v = DICE[NAMES.indexOf(n)];
        o += `<g class="ac ${s.pick.includes(n) ? 'path' : 'vis'}"><rect x="${X0 + cx * S + 2}" y="${Y0 + cy * S + 2}" width="${S - 4}" height="${S - 4}" rx="6"/><text x="${X0 + cx * S + S / 2}" y="${Y0 + cy * S + S / 2 + 4}" text-anchor="middle">${v}</text><text class="cn" x="${X0 + cx * S + 10}" y="${Y0 + cy * S + 18}">${n}</text></g>`;
      });
      o += `<text class="cn" x="${X0 + 4 * S + 20}" y="${Y0 + 30}">마주 보는 면</text><text class="cn" x="${X0 + 4 * S + 20}" y="${Y0 + 52}">A–F, B–E, C–D</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 4 * S + 150} ${Y0 * 2 + 3 * S}" role="img" aria-label="주사위 전개도">${o}</svg>`;
    },
  };
}
