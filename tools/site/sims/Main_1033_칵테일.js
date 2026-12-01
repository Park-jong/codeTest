// ───────── 1033 칵테일 ─────────
{
  const N = 4, RAT = [[0, 1, 2, 3], [1, 2, 4, 1], [0, 3, 2, 5]];

  SIMS['Main_1033_칵테일'] = {
    summary: `재료 N개로 칵테일을 만들 때 "a번 재료 : b번 재료 = p : q" 꼴의 비율 정보 N-1개가 주어집니다(모든 재료가 비율로 이어짐). 비율을 모두 만족하는 각 재료의 정수 질량을 구합니다.`,
    idea: `첫 비율로 전체 비율을 시작하고, 아직 쓰지 않은 비율 중 전체 비율과 겹치는 재료가 있는 것을 찾아 합칩니다. 겹치는 재료의 값이 같아지도록 두 비율에 각각 (최소공배수 / 자기 값)을 곱한 뒤, 새로 나온 재료의 값을 전체 비율에 옮겨 적습니다. 각 비율은 처음에 최대공약수로 나눠 작게 만들어 둡니다.`,
    input: `${N}\n${RAT.map(r => r.join(' ')).join('\n')}`,
    output: '8 12 3 20',
    inputNote: `재료 4개, 비율 3개입니다. 0:1 = 2:3에서 시작해 1번 재료를 통해 2번을, 0번 재료를 통해 3번을 차례로 붙입니다.`,
    ranges: [[25, 81]],
    legend: [['path', '전체 비율'], ['fresh', '이번에 합치는 비율'], ['cur', '두 비율이 겹치는 재료']],
    gen() {
      const g = (a, b) => b ? g(b, a % b) : a;
      const drinks = RAT.map(([a, b, p, q]) => { const r = Array(N).fill(0), d = g(Math.max(p, q), Math.min(p, q)); r[a] = p / d; r[b] = q / d; return r; });
      const total = drinks[0];
      const used = Array(N - 1).fill(false); used[0] = true;
      let count = 1;
      const rec = recorder();
      const st = { total: total.slice(), sub: null, j: -1 };
      const vars = () => [['합친 비율 수', count]];
      rec.push(25, `첫 비율 ${RAT[0][0]} : ${RAT[0][1]} = ${RAT[0][2]} : ${J(RAT[0][3], '으로/로')} 전체 비율을 시작합니다.`, st, vars());
      while (count < N - 1) {
        for (let i = 1; i < N - 1; i++) {
          if (used[i]) continue;
          for (let j = 0; j < N; j++) {
            if (total[j] && drinks[i][j]) {
              const n1 = total[j], n2 = drinks[i][j], l = n1 / g(n1, n2) * n2, m1 = l / n1, m2 = l / n2;
              const subBefore = drinks[i].slice();
              for (let k = 0; k < N; k++) { total[k] *= m1; drinks[i][k] *= m2; }
              Object.assign(st, { total: total.slice(), sub: drinks[i].slice(), j });
              rec.push(41, `비율 ${RAT[i][0]} : ${RAT[i][1]} = ${subBefore[RAT[i][0]]} : ${J(subBefore[RAT[i][1]], '은/는')} ${j}번 재료가 겹칩니다. ${j}번 값 ${n1}과 ${n2}의 최소공배수 ${l}에 맞춰 전체에 ×${m1}, 이 비율에 ×${J(m2, '을/를')} 합니다.`.replace(`${n1}과`, J(n1, '과/와')), st, vars());
              for (let k = 0; k < N; k++) if (!total[k] || !drinks[i][k]) total[k] += drinks[i][k];
              used[i] = true; count++;
              Object.assign(st, { total: total.slice(), sub: null, j: -1 });
              rec.push(43, `새로 나온 재료 값을 전체 비율에 옮겨 적습니다: ${total.join(' : ')}.`, st, vars());
              break;
            }
          }
        }
      }
      rec.push(49, `모든 비율을 합친 질량은 ${total.join(' ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 70, X0 = 70;
      let o = '';
      for (let k = 0; k < N; k++) o += `<text class="cn" x="${X0 + k * S + S / 2}" y="16" text-anchor="middle">재료 ${k}</text>`;
      [['전체', s.total, 'path'], ['합칠 비율', s.sub, 'fresh']].forEach(([nm, arr, cls], r) => {
        const y = 24 + r * 52;
        o += `<text class="cap" x="6" y="${y + 26}" style="font-size:12px">${nm}</text>`;
        for (let k = 0; k < N; k++) {
          const v = arr ? arr[k] : null;
          const c = v ? (k === s.j ? 'cur' : cls) : '';
          o += `<g class="ac ${c}"><rect x="${X0 + k * S + 3}" y="${y}" width="${S - 6}" height="40" rx="6"/><text x="${X0 + k * S + S / 2}" y="${y + 26}" text-anchor="middle">${v || ''}</text></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + N * S + 10} 130" role="img" aria-label="재료 비율">${o}</svg>`;
    },
  };
}
