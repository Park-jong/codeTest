// ───────── 32954 젓가락 고르기 ─────────
{
  const K = 3, A = [5, 4, 2];

  SIMS['Main_32954_젓가락고르기'] = {
    summary: `색이 N종류인 젓가락이 색마다 A_i개 있고, 같은 색 두 개가 한 쌍입니다. 색을 보지 않고 X개를 뽑을 때, 어떻게 뽑히더라도 반드시 K쌍을 만들 수 있는 최소 X를 구합니다(불가능하면 -1).`,
    idea: `"가장 운이 나쁘게" 뽑혀서 K−1쌍밖에 못 만드는 경우 최대 몇 개까지 뽑을 수 있는지 구하고, 거기에 1개를 더하면 됩니다. 운이 나쁜 경우는 색마다 한 개씩 짝 없이 남기고(처음 N개), 쌍은 홀수 개로 맞춰 남는 한 개가 짝을 이루지 않게 쌓는 것입니다. 색별로 쌓을 수 있는 쌍을 더해 가다가 K번째 쌍이 되는 순간의 개수가 답입니다.`,
    input: `${A.length} ${K}\n${A.join(' ')}`,
    output: '8',
    inputNote: `젓가락 색 3종류(5개, 4개, 2개), 필요한 쌍 3개.`,
    ranges: [[24, 49]],
    legend: [['vis', '최악의 경우 뽑힌 젓가락'], ['dep', '쌍을 이룬 젓가락'], ['path', 'K번째 쌍을 완성하는 마지막 한 개'], ['blank', '남은 젓가락']],
    gen() {
      const st = { drawn: A.map(() => 0), pairs: A.map(() => 0), bad: 0, count: 0, last: -1, color: -1 };
      const rec = recorder();
      const vars = calc => [['badCase (뽑은 수)', st.bad], ['만든 쌍', `${st.count} / ${K}`], ['계산', calc || '-']];
      const total = A.reduce((s, a) => s + Math.floor(a / 2), 0);
      rec.push(25, `만들 수 있는 쌍은 최대 ${A.map(a => Math.floor(a / 2)).join(' + ')} = ${total}개로 ${K}개 이상이니 가능합니다.`, st, vars());
      st.drawn = A.map(() => 1); st.bad = A.length;
      rec.push(28, `최악의 경우는 먼저 모든 색을 한 개씩 뽑아 쌍이 하나도 없는 상태입니다: ${A.length}개.`, st, vars());
      for (let i = 0; i < A.length; i++) {
        let num = A[i]; const even = num % 2 === 0; if (even) num--;
        st.color = i;
        if (num <= 2) { rec.push(34, `색 ${i + 1}(${A[i]}개)은 짝 없이 한 개만 남기는 상태로는 더 쌓을 쌍이 없습니다.`, st, vars()); continue; }
        const c = Math.floor(num / 2);
        if (st.count + c < K) {
          st.drawn[i] = num; st.pairs[i] = c; st.bad += num - 1; st.count += c;
          rec.push(38, `색 ${i + 1}: ${even ? `${A[i]}개 중 한 개는 남겨 홀수 ${num}개로 맞추고, ` : ''}${num}개를 뽑으면 ${c}쌍 + 짝 없는 1개. ${num - 1}개를 더 뽑아도 아직 ${st.count}쌍(< ${K})입니다.`, st, vars(`badCase += ${num - 1}`));
        } else {
          const need = K - st.count; st.drawn[i] = 1 + need * 2 - 1; st.pairs[i] = need; st.bad += need * 2 - 1; st.count = K; st.last = i;
          rec.push(40, `색 ${i + 1}: ${need > 1 ? `${need - 1}쌍을 더 쌓고(2개씩) ` : '이미 뽑힌 한 개와 '}한 개를 더 뽑는 순간 ${K}번째 쌍이 완성됩니다. ${need * 2 - 1}개를 더해 ${st.bad}개.`, st, vars(`badCase += (${K} − ${st.count - need}) × 2 − 1 = ${need * 2 - 1}`));
          break;
        }
      }
      st.color = -1;
      rec.push(49, `${st.bad - 1}개까지는 운이 나쁘면 ${K - 1}쌍뿐일 수 있지만, ${st.bad}개를 뽑으면 반드시 ${K}쌍이 생깁니다. 답 ${st.bad} — 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 30, H = 70, X0 = 110;
      let o = '';
      A.forEach((a, i) => {
        const y = 14 + i * 100;
        o += `<text class="cap${i === s.color ? '' : ''}" x="8" y="${y + 32}">색 ${i + 1}</text><text class="cn" x="8" y="${y + 50}">${a}개 · ${s.pairs[i]}쌍</text>`;
        for (let k = 0; k < a; k++) {
          const drawn = k < s.drawn[i], inPair = k >= 1 && k < 1 + s.pairs[i] * 2;
          const isLast = s.last === i && k === s.drawn[i] - 1;
          const cls = isLast ? 'path' : drawn ? (inPair ? 'dep' : 'vis') : 'blank';
          o += `<g class="ac ${cls}"><rect x="${X0 + k * (W + 10) + (k >= 1 ? Math.floor((k - 1) / 2) * 8 : 0)}" y="${y}" width="${W}" height="${H}" rx="8"/></g>`;
        }
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + 5 * (W + 10) + 30} ${14 + A.length * 100}" style="max-width:520px" role="img" aria-label="색별 젓가락">${o}</svg>`;
    },
  };
}
