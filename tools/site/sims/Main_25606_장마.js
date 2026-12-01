// ───────── 25606 장마 ─────────
{
  const N = 6, M = 3, A = [4, 7, 2, 9, 3, 5], QS = [[1, 4], [2, 4], [1, 6], [2, 3]];

  SIMS['Main_25606_장마'] = {
    summary: `N일 동안 매일 새 상자를 내놓아 그날 내린 비 aₜ만큼 물을 받고, 그다음 날부터 보관된 상자에서는 매일 물이 M씩 증발합니다(M보다 적으면 남은 만큼). "t일째 모든 상자의 물의 합"과 "t일째 증발한 물의 합"을 묻는 질문에 답합니다.`,
    idea: `상자 i(i일째 받은 물 a)는 다음 날부터 매일 M씩 줄다가, a / M일이 지난 다음 날 나머지 a % M을 마지막으로 증발시키고 빕니다. 그래서 그 날(removeDay)에 "증발 중인 상자 수 -1"과 "나머지 a % M"을 적어 두고(차분 배열), 날짜를 앞에서부터 훑으며 누적합으로 증발 중인 상자 수를 구합니다. 그날 증발량 = (꽉 차게 M씩 증발하는 상자 수) × M + 마지막 나머지들, 그날 물의 합 = 어제 합 + 오늘 비 - 오늘 증발량입니다.`,
    input: `${N} ${M} ${QS.length}\n${A.join(' ')}\n${QS.map(q => q.join(' ')).join('\n')}`,
    output: '10\n5\n8\n4',
    inputNote: `6일 동안 비를 받고 M = 3씩 증발합니다. 1~3일째 상자는 6일 안에 마지막 물(1~2)까지 증발하고, 4~6일째 상자는 아직 물이 남아 차분 배열에 적을 것이 없습니다.`,
    ranges: [[28, 35], [48, 70]],
    legend: [['cur', '지금 계산하는 날'], ['trybad2', '마지막으로 증발하는 날 (removeDay)'], ['vis', '물이 남은 상자'], ['blank', '아직 없는 상자']],
    gen() {
      // 화면용: 상자별 날짜별 남은 물
      const water = A.map((a, i) => { const row = Array(N).fill(null); let w = a; for (let t = i; t < N; t++) { if (t > i) w = Math.max(0, w - M); row[t] = w; } return row; });
      const remainCount = Array(N + 1).fill(0), removeSum = Array(N + 1).fill(0), remainSum = Array(N + 1).fill(0);
      const rec = recorder();
      const st = { box: -1, day: -1, rd: [], rc: remainCount.slice(), rs: removeSum.slice(), rm: remainSum.slice(), water, swept: 0 };
      const snap = (o) => Object.assign(st, { rc: remainCount.slice(), rs: removeSum.slice(), rm: remainSum.slice() }, o);
      const vars = () => [['M', M]];
      rec.push(28, `표의 행은 상자(받은 날), 열은 날짜이고 칸은 그날 끝의 남은 물입니다. 먼저 상자마다 마지막으로 증발하는 날을 차분 배열에 적습니다.`, st, vars());
      const rd = [];
      A.forEach((a, i) => {
        const day = Math.floor(a / M) + i + 2;
        let msg;
        if (day <= N) { remainCount[day]--; removeSum[day] += a % M; rd.push([i, day]); msg = `${i + 1}일째 상자(${a}): ${a < M ? `${M}보다 적어 다음 날인 ${day}일째에 ${J(a, '이/가')} 모두 증발합니다` : `${i + 2}일째부터 ${M}씩 ${Math.floor(a / M)}일 줄고, ${day}일째에 나머지 ${J(a % M, '이/가')} 증발합니다`}. remainCount[${day}]에 -1, removeSum[${day}]에 +${J(a % M, '을/를')} 적습니다.`; }
        else msg = `${i + 1}일째 상자(${a}): 마지막으로 증발하는 날이 ${day}일째라 ${N}일 안에는 끝나지 않아 적을 것이 없습니다.`;
        snap({ box: i, rd: rd.slice() });
        rec.push(day <= N ? 32 : 31, msg, st, vars());
      });
      for (let t = 1; t <= N; t++) {
        remainCount[t] += remainCount[t - 1] + 1;
        const tail = removeSum[t];
        removeSum[t] += (remainCount[t] - 1) * M;
        remainSum[t] = A[t - 1] + remainSum[t - 1] - removeSum[t];
        snap({ box: -1, day: t - 1, swept: t });
        rec.push(68, `${t}일째: 오늘 새 상자까지 셈한 상자 수 누적 ${remainCount[t]}개 중 오늘 받은 상자를 뺀 ${remainCount[t] - 1}개가 ${M}씩 증발${tail ? `하고, 끝나는 상자의 나머지 ${J(tail, '이/가')} 더해져` : '해'} 증발량은 ${removeSum[t]}입니다. 물의 합 = ${remainSum[t - 1]} + ${A[t - 1]} - ${removeSum[t]} = ${remainSum[t]}.`, st, vars());
      }
      const out = QS.map(([type, day]) => type === 1 ? remainSum[day] : removeSum[day]);
      snap({ day: -1 });
      rec.push(61, `질문에 답합니다: ${QS.map(([type, day], k) => `"${type} ${day}" → ${type === 1 ? '물의 합' : '증발량'} ${out[k]}`).join(', ')}. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, R = N + 3, OX = 104, OY = 28;
      const inner = gridSvg(R, N, k => {
        const r = Math.floor(k / N), c = k % N;
        if (r < N) {
          const w = s.water[r][c];
          if (w == null) return { cls: 'blank', t: '' };
          const isRd = s.rd.some(([i, d]) => i === r && d - 1 === c);
          return { cls: isRd ? 'trybad2' : c === s.day ? 'cur' : r === s.box ? 'cur' : w > 0 ? 'vis' : '', t: w };
        }
        const arr = [s.rc, s.rs, s.rm][r - N], v = arr[c + 1];
        const shown = r === N + 2 ? c < s.swept : true;
        return { cls: c === s.day ? 'cur' : '', t: shown ? v : '' };
      }).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      const cs = Math.min(52, Math.floor(472 / N));
      let lab = '';
      for (let c = 0; c < N; c++) lab += `<text class="cn" x="${OX + 4 + c * cs + cs / 2}" y="${OY - 6}" text-anchor="middle">${c + 1}일</text>`;
      const names = [...A.map((a, i) => `${i + 1}일 상자(${a})`), 'remainCount', 'removeSum', 'remainSum'];
      names.forEach((nm, r) => { lab += `<text class="cn" x="${OX - 4}" y="${OY + 4 + r * cs + cs / 2 + 4}" text-anchor="end">${nm}</text>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${OX + N * cs + 16} ${OY + R * cs + 12}" role="img" aria-label="상자별 물과 누적 배열">${lab}<g transform="translate(${OX},${OY})">${inner}</g></svg>`;
    },
  };
}
