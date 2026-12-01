// ───────── 27896 특별한 서빙 ─────────
{
  const M = 12, X = [4, 6, 3, 8, 2, 5, 7, 1], N = X.length;

  SIMS['Main_27896_특별한서빙'] = {
    summary: `학생 N명이 줄을 서 있고, i번째 학생에게 파묻튀를 주면 불만도가 xᵢ 오르고 가지를 주면 xᵢ 내려갑니다. 앞에서부터 차례로 나눠 줄 때 불만도가 한 번이라도 M 이상이 되면 안 됩니다. 필요한 가지의 최소 개수를 구합니다.`,
    idea: `일단 모두 파묻튀를 준다고 보고 불만도를 더해 가다가, M 이상이 되는 순간 지금까지의 학생 중 xᵢ가 가장 큰 학생에게 대신 가지를 줬다고 바꿉니다(불만도가 2xᵢ 줄어듦). 가장 큰 값을 바꾸는 것이 한 번에 가장 많이 줄여 앞으로도 유리하므로, 최대 힙으로 그 학생을 찾습니다.`,
    input: `${N} ${M}\n${X.join(' ')}`,
    output: '2',
    inputNote: `학생 8명, 불만도는 12 미만이어야 합니다. 불만도가 넘칠 때마다 지금까지 가장 불만이 큰 학생을 가지로 바꿉니다.`,
    ranges: [[20, 33]],
    legend: [['cur', '지금 서빙받는 학생'], ['path', '가지를 받은 학생'], ['vis', '파묻튀를 받은 학생']],
    gen() {
      const rec = recorder();
      let sum = 0, count = 0;
      const heap = [], gaji = [];
      const st = { k: -1, gaji: [], sum: 0 };
      const vars = () => [['불만도', sum], ['가지 수', count]];
      rec.push(21, `불만도 0에서 시작해 앞에서부터 서빙합니다. 불만도가 ${M} 이상이 되면 안 됩니다.`, st, vars());
      for (let i = 0; i < N; i++) {
        heap.push([X[i], i]); sum += X[i];
        let msg = `${i + 1}번 학생(x = ${X[i]})에게 파묻튀를 주면 불만도 ${sum}.`;
        if (sum >= M) {
          heap.sort((a, b) => b[0] - a[0]);
          const [g, gi] = heap.shift();
          sum -= g * 2; count++; gaji.push(gi);
          msg += ` ${M} 이상이라 지금까지 가장 큰 ${gi + 1}번(x = ${g})에게 가지를 준 것으로 바꿔 불만도가 ${g * 2} 줄어 ${J(sum, '이/가')} 됩니다.`;
        }
        Object.assign(st, { k: i, gaji: gaji.slice(), sum });
        rec.push(msg.includes('바꿔') ? 28 : 25, msg, st, vars());
      }
      Object.assign(st, { k: -1 });
      rec.push(33, `가지는 최소 ${count}개 필요하고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 56, X0 = 8;
      let o = '';
      X.forEach((x, i) => {
        const cls = i === s.k ? 'cur' : s.gaji.includes(i) ? 'path' : i < s.k || s.k < 0 && s.gaji.length ? 'vis' : '';
        o += `<g class="ac ${s.gaji.includes(i) && i !== s.k ? 'path' : cls}"><rect x="${X0 + i * S + 3}" y="20" width="${S - 6}" height="${S - 6}" rx="8"/><text x="${X0 + i * S + S / 2}" y="${20 + S / 2 + 2}" text-anchor="middle">${x}</text></g>`;
        o += `<text class="cn" x="${X0 + i * S + S / 2}" y="${20 + S + 10}" text-anchor="middle">${s.gaji.includes(i) ? '가지' : i <= s.k || s.k < 0 && s.gaji.length ? '파묻튀' : ''}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + N * S} ${20 + S + 18}" role="img" aria-label="학생 줄">${o}</svg>`;
    },
  };
}
