// ───────── 10999 구간 합 구하기 2 ─────────
{
  const ARR = [1, 2, 3, 4, 5, 6], N = ARR.length;
  const OPS = [[1, 2, 5, 3], [2, 3, 4], [1, 1, 3, 2], [2, 2, 6]];

  // 노드 위치: 구간 가운데(잎 단위)와 깊이
  const POS = {};
  (function place(s, e, node, d) {
    POS[node] = { s, e, d, x: (s + e) / 2 };
    if (s === e) return;
    const m = Math.floor((s + e) / 2);
    place(s, m, node * 2, d + 1); place(m + 1, e, node * 2 + 1, d + 1);
  })(0, N - 1, 1, 0);
  const rng = node => POS[node].s === POS[node].e ? `[${POS[node].s + 1}]` : `[${POS[node].s + 1}, ${POS[node].e + 1}]`;

  SIMS['Main_10999_구간합구하기2'] = {
    summary: `수 N개가 있고, "b번째부터 c번째 수에 모두 d 더하기"와 "b번째부터 c번째 수의 합 구하기"가 섞여서 주어집니다. 합을 묻는 질문마다 답을 출력합니다.`,
    idea: `세그먼트 트리의 각 노드에 자기 구간의 합(sum)을 둡니다. 구간에 더할 때는 질문 구간에 완전히 들어가는 노드에서 멈추고, 자식들에게 더할 값은 change(lazy)에 적어 두기만 합니다. 나중에 어떤 노드를 방문할 때 맨 먼저 lazy()로 미뤄 둔 값을 합에 반영하고 자식에게 한 단계 넘깁니다. 그래서 갱신과 질문 모두 O(log N)입니다.`,
    input: `${N} ${OPS.filter(o => o[0] === 1).length} ${OPS.filter(o => o[0] === 2).length}\n${ARR.join('\n')}\n${OPS.map(o => o.join(' ')).join('\n')}`,
    output: '13\n36',
    inputNote: `수 6개에 더하기 두 번과 합 질문 두 번을 섞었습니다. 첫 더하기에서 미뤄 둔 값(+3)이 다음 질문에서 내려가며 반영되는 모습을 볼 수 있습니다.`,
    ranges: [[27, 42], [47, 89]],
    legend: [['cur', '지금 방문한 노드'], ['path', '구간에 완전히 들어가는 노드'], ['dead', '겹치지 않는 노드'], ['fresh', '미뤄 둔 값 (+d)']],
    gen() {
      const sum = Array(N * 4).fill(0), change = Array(N * 4).fill(0);
      const rec = recorder();
      const out = [];
      let marks = {}, opText = '-';
      const st = {};
      const snap = (cur) => Object.assign(st, { sum: sum.slice(), change: change.slice(), cur, marks: { ...marks } });
      const vars = () => [['명령', opText], ['출력', out.join(', ') || '-']];
      const init = (s, e, node) => {
        if (s === e) return sum[node] = ARR[s];
        const m = Math.floor((s + e) / 2);
        return sum[node] = init(s, m, node * 2) + init(m + 1, e, node * 2 + 1);
      };
      init(0, N - 1, 1);
      snap(0);
      rec.push(27, `init으로 트리를 만들었습니다. 잎에는 각 수가, 위의 노드에는 자기 구간의 합이 들어 있습니다(맨 위 = 전체 합 ${sum[1]}).`, st, vars());

      const lazy = (s, e, node) => {
        if (change[node] === 0) return '';
        const c = change[node];
        sum[node] += c * (e - s + 1);
        if (e !== s) { change[node * 2] += c; change[node * 2 + 1] += c; }
        change[node] = 0;
        return `먼저 미뤄 둔 +${J(c, '을/를')} 반영해 합을 ${sum[node]}${e !== s ? '(으)로 바꾸고 두 자식에게 +' + J(c, '을/를') + ' 넘깁니다' : '(으)로 바꿉니다'}. `.replace(`${sum[node]}(으)로`, J(sum[node], '으로/로'));
      };
      const getSum = (s, e, node, l, r) => {
        const pre = lazy(s, e, node);
        if (e < l || s > r) { marks[node] = 'dead'; snap(node); rec.push(66, `${pre}${rng(node)} 노드는 질문 구간과 겹치지 않아 0을 돌려줍니다.`, st, vars()); return 0; }
        if (s >= l && e <= r) { marks[node] = 'path'; snap(node); rec.push(67, `${pre}${rng(node)} 노드는 질문 구간에 완전히 들어가므로 합 ${J(sum[node], '을/를')} 그대로 돌려줍니다.`, st, vars()); return sum[node]; }
        snap(node); rec.push(68, `${pre}${rng(node)} 노드는 질문 구간과 일부만 겹쳐 두 자식으로 나눠 묻습니다.`, st, vars());
        const m = Math.floor((s + e) / 2);
        return getSum(s, m, node * 2, l, r) + getSum(m + 1, e, node * 2 + 1, l, r);
      };
      const update = (s, e, node, l, r, d) => {
        const pre = lazy(s, e, node);
        if (e < l || s > r) { marks[node] = 'dead'; snap(node); rec.push(75, `${pre}${rng(node)} 노드는 더할 구간과 겹치지 않아 그냥 돌아갑니다.`, st, vars()); return; }
        if (e <= r && s >= l) {
          sum[node] += d * (e - s + 1);
          if (e !== s) { change[node * 2] += d; change[node * 2 + 1] += d; }
          marks[node] = 'path'; snap(node);
          rec.push(e !== s ? 80 : 78, `${pre}${rng(node)} 노드는 더할 구간에 완전히 들어갑니다. 수 ${e - s + 1}개에 ${d}씩 더해 합을 ${J(sum[node], '으로/로')} 바${e !== s ? `꾸고, 자식들에게는 내려가지 않고 +${J(d, '을/를')} 미뤄 둡니다.` : '꿉니다.'}`, st, vars());
          return;
        }
        snap(node); rec.push(85, `${pre}${rng(node)} 노드는 더할 구간과 일부만 겹쳐 두 자식으로 내려갑니다.`, st, vars());
        const m = Math.floor((s + e) / 2);
        update(s, m, node * 2, l, r, d); update(m + 1, e, node * 2 + 1, l, r, d);
        sum[node] = sum[node * 2] + sum[node * 2 + 1];
        snap(node); rec.push(88, `${rng(node)} 노드의 합을 두 자식의 합 ${sum[node * 2]} + ${sum[node * 2 + 1]} = ${J(sum[node], '으로/로')} 다시 계산합니다.`, st, vars());
      };

      for (const op of OPS) {
        marks = {};
        if (op[0] === 1) {
          const [, b, c, d] = op;
          opText = `${b}~${c}번째에 +${d}`;
          snap(0); rec.push(35, `명령 "1 ${b} ${c} ${d}": ${b}번째부터 ${c}번째 수에 ${d}씩 더합니다. 루트부터 내려갑니다.`, st, vars());
          update(0, N - 1, 1, b - 1, c - 1, d);
        } else {
          const [, b, c] = op;
          opText = `${b}~${c}번째 합`;
          snap(0); rec.push(39, `명령 "2 ${b} ${c}": ${b}번째부터 ${c}번째 수의 합을 구합니다. 루트부터 내려갑니다.`, st, vars());
          const v = getSum(0, N - 1, 1, b - 1, c - 1);
          out.push(v);
          snap(0); rec.push(39, `완전히 들어간 노드들의 합을 더하면 ${v}입니다. 답으로 ${J(v, '을/를')} 출력합니다.`, st, vars());
        }
      }
      marks = {}; opText = '-'; snap(0);
      rec.push(42, `모든 명령을 처리했습니다. 출력은 ${out.join(', ')}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, LW = 78, X0 = 6, RH = 70, BW = 64, BH = 40;
      let edges = '', nodes = '';
      for (const k of Object.keys(POS)) {
        const node = +k, p = POS[node], cx = X0 + (p.x + 0.5) * LW, cy = 36 + p.d * RH;
        if (POS[node * 2]) [node * 2, node * 2 + 1].forEach(c => { const q = POS[c]; edges += `<line x1="${cx}" y1="${cy + BH / 2}" x2="${X0 + (q.x + 0.5) * LW}" y2="${36 + q.d * RH - BH / 2}" style="stroke:var(--line);stroke-width:1.5"/>`; });
        const cls = node === s.cur ? 'cur' : s.marks[node] || '';
        nodes += `<g class="ac ${cls}"><rect x="${cx - BW / 2}" y="${cy - BH / 2}" width="${BW}" height="${BH}" rx="7"/><text x="${cx}" y="${cy + 6}" text-anchor="middle">${s.sum[node]}</text></g>`;
        nodes += `<text class="cn" x="${cx}" y="${cy - BH / 2 - 4}" text-anchor="middle">${rng(node)}</text>`;
        if (s.change[node]) nodes += `<g class="ac fresh"><rect x="${cx + BW / 2 - 22}" y="${cy + BH / 2 - 10}" width="30" height="18" rx="9"/><text x="${cx + BW / 2 - 7}" y="${cy + BH / 2 + 3}" text-anchor="middle" style="font-size:11px">+${s.change[node]}</text></g>`;
      }
      const H = 36 + 3 * RH + BH / 2 + 8;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * LW + 10} ${H}" role="img" aria-label="세그먼트 트리">${edges}${nodes}</svg>`;
    },
  };
}
