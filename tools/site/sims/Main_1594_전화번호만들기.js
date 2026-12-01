// ───────── 1594 전화번호 만들기 ─────────
{
  const NUM = '1123325', N = NUM.length;

  SIMS['Main_1594_전화번호만들기'] = {
    summary: `N자리 전화번호를 2자리 또는 3자리 그룹으로 나눕니다. 모든 숫자가 같은 그룹은 2점, 3자리 중 두 숫자만 같은 그룹은 1점, 나머지는 0점일 때, 점수 합이 최대가 되게 나눈 전화번호를 출력합니다(여럿이면 '-'가 숫자보다 앞서는 사전순으로 가장 앞선 것).`,
    idea: `앞에서 i자리까지 나눈 최선의 결과를 strings[i], 그 점수를 scores[i]에 둡니다. i자리는 i-2자리 결과 뒤에 2자리 그룹을 붙이거나, i-3자리 결과 뒤에 3자리 그룹을 붙여 만들 수 있으므로 둘 중 점수가 큰 쪽을, 같으면 사전순으로 앞선 문자열을 고릅니다. 그룹 점수는 미리 위치별로 계산해 둡니다.`,
    input: NUM,
    output: '11-233-25',
    inputNote: `7자리 번호입니다. 5자리까지에서 "112-33"과 "11-233"이 3점으로 같아 사전순('-'가 앞섬)으로 "11-233"을 고르는 모습을 볼 수 있습니다.`,
    ranges: [[59, 110]],
    legend: [['cur', '지금 채우는 자리 수'], ['path', '고른 결과'], ['vis', '이미 채운 결과']],
    gen() {
      const g2 = i => NUM[i] === NUM[i + 1] ? 2 : 0;
      const g3 = i => { const a = NUM[i], b = NUM[i + 1], c = NUM[i + 2]; return a === b && b === c ? 2 : a === b || b === c || a === c ? 1 : 0; };
      const strings = Array(N + 1).fill(null), scores = Array(N + 1).fill(null);
      const rec = recorder();
      const st = { strings: strings.slice(), scores: scores.slice(), cur: -1 };
      const vars = () => [['자리 수 i', st.cur < 0 ? '-' : st.cur]];
      rec.push(62, `앞에서부터 i자리(2~${N})까지 나누는 최선의 방법을 차례로 구합니다.`, st, vars());
      for (let i = 2; i <= N; i++) {
        const cands = [];
        let msg = '';
        if (i !== 3) {
          const p = i - 2, sc = (scores[p] ?? 0) + g2(p), s2 = i === 2 ? NUM.slice(0, 2) : `${strings[p]}-${NUM.slice(p, i)}`;
          scores[i] = sc; strings[i] = s2; cands.push(`2자리 그룹 붙이기: ${s2} (${sc}점)`);
        }
        if (i >= 3 && i !== 4) {
          const p = i - 3, sc = (scores[p] ?? 0) + g3(p), s3 = i === 3 ? NUM.slice(0, 3) : `${strings[p]}-${NUM.slice(p, i)}`;
          cands.push(`3자리 그룹 붙이기: ${s3} (${sc}점)`);
          if (i === 3) { scores[i] = sc; strings[i] = s3; }
          else if (sc > scores[i]) { scores[i] = sc; strings[i] = s3; msg = '3자리 쪽 점수가 더 높습니다.'; }
          else if (sc === scores[i]) { if (strings[i] > s3) { msg = `점수가 같아 사전순으로 앞선 ${J(s3, '을/를')} 고릅니다.`; strings[i] = s3; } else msg = `점수가 같지만 ${J(strings[i], '이/가')} 사전순으로 앞서 그대로 둡니다.`; }
          else msg = '2자리 쪽 점수가 더 높습니다.';
        }
        Object.assign(st, { strings: strings.slice(), scores: scores.slice(), cur: i });
        rec.push(i === 2 || i === 4 ? 79 : 99, `${i}자리: ${cands.join(' / ')}. ${msg}`.trim(), st, vars());
      }
      Object.assign(st, { cur: -1 });
      rec.push(65, `전체 ${N}자리의 결과 ${strings[N]}(${scores[N]}점)을 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, X0 = 8, RH = 34, Y0 = 30;
      let o = `<text class="cap" x="${X0 + 30}" y="18" text-anchor="middle" style="font-size:12px">i</text><text class="cap" x="${X0 + 200}" y="18" text-anchor="middle" style="font-size:12px">strings[i]</text><text class="cap" x="${X0 + 380}" y="18" text-anchor="middle" style="font-size:12px">scores[i]</text>`;
      for (let i = 2; i <= N; i++) {
        const y = Y0 + (i - 2) * RH, has = s.strings[i] != null;
        const cls = i === s.cur ? 'cur' : has ? (i === N && s.cur < 0 ? 'path' : 'vis') : '';
        o += `<g class="ac ${cls}"><rect x="${X0}" y="${y}" width="60" height="${RH - 6}" rx="6"/><text x="${X0 + 30}" y="${y + RH / 2 + 1}" text-anchor="middle">${i}</text></g>`;
        o += `<g class="ac ${cls}"><rect x="${X0 + 70}" y="${y}" width="260" height="${RH - 6}" rx="6"/><text x="${X0 + 200}" y="${y + RH / 2 + 1}" text-anchor="middle" style="font-family:monospace">${has ? s.strings[i] : ''}</text></g>`;
        o += `<g class="ac ${cls}"><rect x="${X0 + 340}" y="${y}" width="80" height="${RH - 6}" rx="6"/><text x="${X0 + 380}" y="${y + RH / 2 + 1}" text-anchor="middle">${has ? s.scores[i] : ''}</text></g>`;
      }
      o += `<text class="cn" x="${X0}" y="${Y0 + (N - 1) * RH + 18}">전화번호: ${NUM}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + 430} ${Y0 + (N - 1) * RH + 26}" role="img" aria-label="자리 수별 최선의 나눔">${o}</svg>`;
    },
  };
}
