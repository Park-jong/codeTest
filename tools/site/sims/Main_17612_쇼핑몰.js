// ───────── 17612 쇼핑몰 ─────────
{
  const K = 2, MEM = [[11, 3], [22, 1], [33, 2], [44, 2], [55, 1], [66, 3]];

  SIMS['Main_17612_쇼핑몰'] = {
    summary: `계산대 K개 앞에 고객 N명이 줄을 서 있고, 물건이 w개인 고객은 계산에 w분이 걸립니다. 고객은 가장 빨리 비는 계산대로 가고(같으면 번호가 작은 곳), 동시에 계산이 끝나면 번호가 큰 계산대 고객이 먼저 나갑니다. 나가는 순서대로 i × 회원번호를 더한 값을 구합니다.`,
    idea: `계산대를 두 개의 우선순위 큐로 관리합니다. wait는 비어 있는 계산대(빈 시각이 빠른 순, 같으면 번호가 작은 순)이고, count는 계산 중인 계산대(끝나는 시각이 빠른 순, 같으면 번호가 큰 순 = 나가는 순서)입니다. 빈 계산대가 없으면 count에서 가장 먼저 끝나는 고객을 내보내고, 같은 시각에 끝나는 고객도 모두 내보낸 뒤 다음 고객을 wait의 맨 앞 계산대에 배정합니다.`,
    input: `${MEM.length} ${K}\n${MEM.map(m => m.join(' ')).join('\n')}`,
    output: '957',
    inputNote: `고객 6명, 계산대 2개. 3분에 두 계산대가 동시에 끝나는 순간이 있어 "번호 큰 계산대가 먼저 나감" 규칙이 드러납니다.`,
    ranges: [[39, 59]],
    legend: [['cur', '방금 배정된 계산대'], ['path', '방금 나간 고객'], ['vis', '계산 중'], ['blank', '비어 있음']],
    gen() {
      const ctr = Array.from({ length: K }, (_, i) => ({ num: i, time: 0, member: null, w: 0 }));
      const st = { ctr, queue: MEM.map(m => [...m]), exits: [], hl: null, result: 0, now: 0 };
      const rec = recorder();
      const vars = () => [['wait (빈 계산대)', st.ctr.filter(c => c.member == null).map(c => `${c.num + 1}번@${c.time}`).join(' ') || '없음'], ['count (계산 중)', st.ctr.filter(c => c.member != null).sort((a, b) => a.time - b.time || b.num - a.num).map(c => `${c.num + 1}번→${c.time}분`).join(' ') || '없음'], ['result', st.result]];
      const exit = (c, line, extra) => {
        const idx = st.exits.length + 1; st.result += idx * c.member;
        st.exits.push([idx, c.member, c.time]); st.now = c.time;
        st.hl = { type: 'exit', num: c.num, id: c.member };
        rec.push(line, `${c.time}분: ${c.num + 1}번 계산대의 고객 ${J(c.member, '이/가')} ${idx}번째로 나갑니다${extra || ''}. ${idx} × ${c.member} = ${idx * c.member}, 누적 ${st.result}.`, st, vars());
        c.member = null;
      };
      rec.push(39, `계산대 ${K}개가 모두 0분부터 비어 있습니다(wait 큐).`, st, vars());
      while (st.queue.length) {
        const [id, w] = st.queue[0];
        if (st.ctr.every(c => c.member != null)) {
          const order = () => st.ctr.filter(c => c.member != null).sort((a, b) => a.time - b.time || b.num - a.num);
          const first = order()[0]; const t = first.time;
          exit(first, 46, ' (빈 계산대가 없어 가장 먼저 끝나는 고객부터)');
          let o2; while ((o2 = order()[0]) && o2.time === t) exit(o2, 48, ' (같은 시각에 끝나서 이어서, 번호가 작은 계산대는 나중에)');
        }
        const free = st.ctr.filter(c => c.member == null).sort((a, b) => a.time - b.time || a.num - b.num)[0];
        st.queue.shift(); st.now = free.time;
        free.time += w; free.member = id; free.w = w;
        st.hl = { type: 'in', num: free.num };
        rec.push(54, `고객 ${id}(물건 ${w}개)을 가장 빨리 빈 ${free.num + 1}번 계산대에 배정합니다. ${free.time - w}분에 시작해 ${free.time}분에 끝납니다.`, st, vars());
      }
      while (st.ctr.some(c => c.member != null)) {
        const c = st.ctr.filter(c => c.member != null).sort((a, b) => a.time - b.time || b.num - a.num)[0];
        exit(c, 57, ' (줄이 비어 남은 고객을 끝나는 순서대로)');
      }
      st.hl = null;
      rec.push(59, `모두 나갔습니다. 나간 순서 ${J(st.exits.map(e => e[1]).join(', '), '으로/로')} 계산한 값은 ${st.result}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      let o = `<text class="cap" x="10" y="20">줄 선 고객</text><text class="cap" x="150" y="20">계산대</text><text class="cap" x="360" y="20">나간 순서</text>`;
      s.queue.forEach(([id, w], k) => { o += `<g class="ac"><rect x="10" y="${32 + k * 40}" width="104" height="32" rx="7"/><text x="62" y="${53 + k * 40}" text-anchor="middle" style="font-size:13px">${id} · ${w}개</text></g>`; });
      s.ctr.forEach((c, k) => {
        const y = 32 + k * 86, cls = s.hl && s.hl.num === c.num ? (s.hl.type === 'in' ? 'cur' : 'path') : c.member != null ? 'vis' : 'blank';
        o += `<text class="cn" x="150" y="${y + 12}">${c.num + 1}번 계산대</text><g class="ac ${cls}"><rect x="150" y="${y + 18}" width="180" height="52" rx="9"/>`;
        o += c.member != null ? `<text x="240" y="${y + 41}" text-anchor="middle">고객 ${c.member}</text><text class="cn" x="240" y="${y + 60}" text-anchor="middle">${c.time}분에 끝남</text>` : s.hl && s.hl.num === c.num && s.hl.type === 'exit' ? `<text x="240" y="${y + 50}" text-anchor="middle" style="font-size:13px">${s.hl.id} 나감 → 빔</text>` : `<text class="cn" x="240" y="${y + 48}" text-anchor="middle">${c.time}분부터 비어 있음</text>`;
        o += '</g>';
      });
      s.exits.forEach(([idx, id, t], k) => {
        const last = k === s.exits.length - 1 && s.hl && s.hl.type === 'exit';
        o += `<g class="ac ${last ? 'path' : 'vis'}"><rect x="360" y="${32 + k * 36}" width="130" height="30" rx="7"/><text x="425" y="${52 + k * 36}" text-anchor="middle" style="font-size:13px">${idx}. ${id} (${t}분)</text></g>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 500 ${Math.max(32 + MEM.length * 40, 32 + K * 86) + 6}" role="img" aria-label="계산대 상황">${o}</svg>`;
    },
  };
}
