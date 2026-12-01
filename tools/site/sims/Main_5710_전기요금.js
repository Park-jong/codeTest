// ───────── 5710 전기 요금 ─────────
{
  const A = 740, B = 340;
  const CUT = [0, 100, 10000, 1000000], COST = [2, 3, 5, 7];
  const fee = w => { let r = 0; for (let i = 0; i < 4; i++) { const hi = i < 3 ? CUT[i + 1] : Infinity; if (w > CUT[i]) r += (Math.min(w, hi) - CUT[i]) * COST[i]; } return r; };

  SIMS['Main_5710_전기요금'] = {
    summary: `사용량 구간마다 1Wh당 요금이 다릅니다(100Wh까지 2원, 10000Wh까지 3원, …). 상근이와 이웃의 사용량을 합쳤을 때 요금 A와, 두 사람 요금의 차이 B가 주어질 때 상근이(더 적게 쓴 쪽)의 요금을 구합니다.`,
    idea: `먼저 요금 A를 거꾸로 계산해 두 사람의 사용량 합을 구합니다. 상근이 사용량 x는 0 ~ 합/2 사이이고, x가 커질수록 (이웃 요금 - 상근이 요금)은 줄어들므로 이 차이가 B가 되는 x를 이분 탐색으로 찾습니다.`,
    input: `${A} ${B}\n0 0`,
    output: '160',
    inputNote: `상근이 80Wh, 이웃 200Wh라면 합 280Wh의 요금은 200 + 3 × 180 = 740원이고, 두 요금은 160원과 500원이라 차이가 340원입니다.`,
    ranges: [[43, 77]],
    legend: [['cur', '탐색 범위'], ['path', 'mid']],
    gen() {
      const total = 100 + (A - 200) / 3; // 풀이의 getWatt: 740원은 두 번째 구간
      const st = { total, left: 0, right: total >> 1, mid: null };
      const rec = recorder();
      let left = 0, right = total >> 1, result = 0;
      const vars = () => [['left / right', `${left} / ${right}`]];
      rec.push(52, `${A}원은 첫 구간 최대 요금 200원을 넘으므로 두 번째 구간입니다. 사용량 합 = (${A} - 200) / 3 + 100 = ${total}Wh.`, st, vars());
      while (left <= right) {
        const mid = (left + right) >> 1, other = total - mid, mc = fee(mid), oc = fee(other), diff = oc - mc;
        Object.assign(st, { left, right, mid });
        if (diff === B) { result = mc; rec.push(68, `mid = ${mid}Wh: 상근이 ${mc}원, 이웃(${other}Wh) ${oc}원, 차이 ${diff} = B라서 상근이 요금은 ${mc}원입니다.`, st, vars()); break; }
        if (diff > B) { rec.push(71, `mid = ${mid}Wh: 상근이 ${mc}원, 이웃(${other}Wh) ${oc}원, 차이 ${diff} > ${J(B, "이라/라")}서 상근이가 더 많이 썼어야 합니다.`, st, vars()); left = mid + 1; }
        else { rec.push(73, `mid = ${mid}Wh: 상근이 ${mc}원, 이웃(${other}Wh) ${oc}원, 차이 ${diff} < ${J(B, "이라/라")}서 상근이가 더 적게 썼어야 합니다.`, st, vars()); right = mid - 1; }
      }
      st.mid = null;
      rec.push(76, `출력 ${result}이 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, half = s.total >> 1, X0 = 30, W = 440, sx = v => X0 + v / half * W;
      let o = `<line x1="${X0}" y1="70" x2="${X0 + W}" y2="70" style="stroke:var(--line);stroke-width:2"/>`;
      for (let v = 0; v <= half; v += 20) o += `<text class="cn" x="${sx(v)}" y="96" text-anchor="middle">${v}</text>`;
      o += `<g class="ac cur"><rect x="${sx(s.left)}" y="58" width="${Math.max(4, sx(s.right) - sx(s.left))}" height="24" rx="6"/></g>`;
      if (s.mid != null) o += `<g class="ac path"><rect x="${sx(s.mid) - 5}" y="50" width="10" height="40" rx="4"/></g><text class="cn" x="${sx(s.mid)}" y="40" text-anchor="middle">mid ${s.mid}Wh</text>`;
      o += `<text class="cap" x="${X0}" y="20">상근이 사용량 x (0 ~ ${half}Wh), 합 ${s.total}Wh</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + W} 110" role="img" aria-label="사용량 이분 탐색">${o}</svg>`;
    },
  };
}
