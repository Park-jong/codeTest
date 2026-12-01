// ───────── 2461 대표 선수 ─────────
{
  const CLS = [[12, 16, 67, 43], [7, 17, 68, 48], [14, 15, 77, 54]], N = CLS.length, M = CLS[0].length;

  SIMS['Main_2461_twopointer_대표선수'] = {
    summary: `N개 학급에 학생이 M명씩 있고 학생마다 능력치가 있습니다. 학급마다 대표를 한 명씩 뽑을 때, 뽑힌 대표들의 능력치 최댓값과 최솟값의 차이를 가장 작게 만들고 그 차이를 구합니다.`,
    idea: `모든 학생을 (학급, 능력치)로 모아 능력치 순으로 정렬하고, 투 포인터로 구간을 잡습니다. 구간 안에 모든 학급이 들어 있지 않으면 오른쪽을 늘리고, 다 들어 있으면 차이(오른쪽 끝 - 왼쪽 끝)를 답 후보로 기록한 뒤 왼쪽을 줄입니다. 학급별 인원 수를 세어 두면 몇 학급이 들어 있는지 바로 알 수 있습니다.`,
    input: `${N} ${M}\n${CLS.map(r => r.join(' ')).join('\n')}`,
    output: '2',
    inputNote: `3개 학급, 4명씩입니다. 1반의 16, 2반의 17, 3반의 15를 뽑으면 차이가 2로 가장 작습니다.`,
    ranges: [[23, 58]],
    legend: [['vis', '구간 안의 학생'], ['cur', '방금 들어오거나 나간 학생'], ['path', '가장 좋은 구간']],
    gen() {
      const s = []; CLS.forEach((r, i) => r.forEach(v => s.push([i, v])));
      s.sort((a, b) => a[1] - b[1]);
      const cnt = Array(N).fill(0);
      let join = 0, left = -1, right = -1, min = Infinity, best = null;
      const rec = recorder();
      const st = { l: -1, r: -1, hit: -1, best: null, cnt: cnt.slice() };
      const vars = () => [['들어 있는 학급 수', join], ['min', min === Infinity ? '∞' : min]];
      const snap = (line, msg, hit) => { Object.assign(st, { l: left, r: right, hit, best, cnt: cnt.slice() }); rec.push(line, msg, st, vars()); };
      snap(23, `학생 ${N * M}명을 능력치 순으로 정렬했습니다. 칸 위 작은 글씨가 학급입니다. 구간은 비어 있습니다.`, -1);
      while (right !== N * M - 1 || join === N) {
        let msg, line, hit;
        if (join === N) {
          const [c, v] = s[++left];
          if (--cnt[c] === 0) join--;
          line = 32; hit = left; msg = `모든 학급이 들어 있으니 왼쪽 학생(${c + 1}반 ${v})을 빼서 구간을 줄입니다.${cnt[c] === 0 ? ` ${c + 1}반이 구간에서 사라졌습니다.` : ''}`;
        } else {
          const [c, v] = s[++right];
          if (++cnt[c] === 1) join++;
          line = 37; hit = right; msg = `아직 모든 학급이 들어 있지 않아 오른쪽 학생(${c + 1}반 ${v})을 넣습니다.`;
        }
        if (join === N) {
          const d = s[right][1] - s[left + 1][1];
          if (d < min) { min = d; best = [left + 1, right]; }
          line = 42; msg += ` ${line === 42 && hit === left ? '그래도 모든 학급이 남아 있어' : '이제 모든 학급이 들어 있어'} 차이 ${s[right][1]} - ${s[left + 1][1]} = ${d === min ? J(d, '으로') + ' min을 갱신합니다' : J(d, '은/는') + ' min보다 작지 않습니다'}.`;
        }
        snap(line, msg, hit);
      }
      Object.assign(st, { hit: -1 });
      snap(46, `오른쪽 끝까지 넣었고 더 줄일 수 없어 끝납니다. 가장 작은 차이는 ${min}이고, 실제 실행 결과와 같습니다.`, -1);
      rec.frames.forEach(f => { f.s.arr = s; });
      return rec.frames;
    },
    draw(f) {
      const s = f.s, arr = s.arr, nn = arr.length, S = Math.min(46, Math.floor(472 / nn)), top = 40;
      let o = `<text class="cap" x="4" y="16">학급별 구간 안 인원: ${s.cnt.map((c, i) => `${i + 1}반 ${c}`).join(' · ')}</text>`;
      arr.forEach(([c, v], i) => {
        const inWin = i > s.l && i <= s.r, isBest = s.best && i >= s.best[0] && i <= s.best[1];
        const cls = i === s.hit ? 'cur' : inWin ? 'vis' : isBest && f.line === 46 ? 'path' : inWin ? 'vis' : '';
        const x = 4 + i * S;
        o += `<text class="cn" x="${x + S / 2}" y="${top - 6}" text-anchor="middle">${c + 1}반</text><g class="ac ${cls}"><rect x="${x + 1.5}" y="${top}" width="${S - 3}" height="${S - 3}" rx="6"/><text x="${x + S / 2}" y="${top + S / 2 + 4}" text-anchor="middle">${v}</text></g>`;
        const mk = [i === s.l + 1 && s.r > s.l ? 'L' : '', i === s.r ? 'R' : ''].filter(Boolean);
        if (mk.length) o += `<text class="mk strong" x="${x + S / 2}" y="${top + S + 18}" text-anchor="middle">▲ ${mk.join('·')}</text>`;
      });
      return `<svg class="anim-svg" viewBox="0 0 ${nn * S + 8} ${top + S + 30}" role="img" aria-label="정렬된 학생">${o}</svg>`;
    },
  };
}
