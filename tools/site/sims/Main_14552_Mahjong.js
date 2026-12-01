// ───────── 14552 Mahjong ─────────
{
  const HAND = [2, 2, 3, 3, 3, 4, 5, 6, 6, 7, 7, 8, 8];

  SIMS['Main_14552_Mahjong'] = {
    summary: `1~9가 적힌 패가 종류마다 4개씩 있습니다. 같은 패 2개는 머리, 연속된 세 패나 같은 패 3개는 몸통입니다. 14개의 패를 "머리 1개 + 몸통 4개" 또는 "서로 다른 머리 7개"로 나눌 수 있으면 완성입니다. 지금 패 13개에 한 개를 더해 완성시킬 수 있는 패(대기패)를 모두 구합니다.`,
    idea: `패를 개수 배열로 들고, 1~9를 하나씩 더해 봅니다(이미 4개인 종류는 제외). 완성 판정은 먼저 머리 7개인지 보고, 아니면 머리로 쓸 종류를 하나씩 정한 뒤 남은 12개를 몸통으로 나눕니다. 몸통은 남은 가장 작은 수부터 "같은 패 3개" 또는 "연속 3개"로 떼어 내는 백트래킹으로 확인합니다. 가장 작은 수는 반드시 어떤 몸통의 시작이어야 하므로 이 두 경우만 보면 됩니다.`,
    input: HAND.join(' '),
    output: '2 3 6 9',
    inputNote: `직접 만든 패 13개입니다. 대기패가 넷이고, 패를 더할 때마다 머리와 몸통이 다르게 나뉩니다.`,
    ranges: [[23, 108]],
    legend: [['cur', '이번에 더한 패'], ['path', '완성: 머리'], ['vis', '완성: 몸통'], ['trybad2', '완성할 수 없음']],
    gen() {
      const nums = Array(10).fill(0);
      HAND.forEach(n => nums[n]++);
      const rec = recorder();
      const res = [];
      const st = { nums: nums.slice(), add: 0, groups: null, ok: null };
      const vars = () => [['더한 패', st.add || '-'], ['대기패', res.join(' ') || '-']];
      rec.push(26, `가진 패 13개를 종류별 개수로 셉니다. 1부터 9까지 하나씩 더해 완성되는지 확인합니다.`, st, vars());
      const body = (cnt, groups) => {
        if (cnt === 0) return true;
        let i = 1;
        while (nums[i] === 0) i++;
        if (nums[i] >= 3) { nums[i] -= 3; groups.push([i, i, i]); const r = body(cnt - 3, groups); nums[i] += 3; if (r) return true; groups.pop(); }
        if (i < 8 && nums[i] > 0 && nums[i + 1] > 0 && nums[i + 2] > 0) {
          nums[i]--; nums[i + 1]--; nums[i + 2]--; groups.push([i, i + 1, i + 2]);
          const r = body(cnt - 3, groups);
          nums[i]++; nums[i + 1]++; nums[i + 2]++;
          if (r) return true; groups.pop();
        }
        return false;
      };
      const check = () => {
        if (nums.filter(c => c === 2).length === 7) return { seven: true, groups: [] };
        const heads = [];
        for (let i = 1; i <= 9; i++) {
          if (nums[i] < 2) continue;
          heads.push(i);
          nums[i] -= 2;
          const groups = [];
          const ok = body(12, groups);
          nums[i] += 2;
          if (ok) return { head: i, groups, heads };
        }
        return { heads };
      };
      for (let i = 1; i <= 9; i++) {
        if (nums[i] === 4) {
          Object.assign(st, { nums: nums.slice(), add: i, groups: null, ok: null });
          rec.push(27, `${J(i, '은/는')} 이미 4개라 더 가져올 수 없습니다.`, st, vars());
          continue;
        }
        nums[i]++;
        const r = check();
        const ok = !!(r.seven || r.head);
        if (ok) res.push(i);
        Object.assign(st, { nums: nums.slice(), add: i, ok, groups: r.head ? [[r.head, r.head], ...r.groups] : null });
        const tried = r.heads.length ? `머리 후보 ${r.heads.join(', ')}` : '머리로 쓸 수 있는 패가 없음';
        const msg = r.seven ? `${J(i, '을/를')} 더하면 서로 다른 머리 7개가 되어 완성입니다.`
          : ok ? `${J(i, '을/를')} 더하면 머리 ${J(r.head + ' ' + r.head, '과/와')} 몸통 ${r.groups.map(g => g.join('')).join(', ')}로 나뉘어 완성입니다. 대기패에 ${J(i, '을/를')} 넣습니다.`
          : `${J(i, '을/를')} 더하면 ${tried} 중 어느 것을 머리로 써도 남은 12개를 몸통 4개로 나눌 수 없습니다.`;
        rec.push(ok ? 30 : 33, msg, st, vars());
        nums[i]--;
      }
      Object.assign(st, { nums: nums.slice(), add: 0, groups: null, ok: null });
      rec.push(38, res.length ? `대기패는 ${res.join(', ')}이고, 실제 실행 결과와 같습니다.` : `대기패가 없어 -1을 출력합니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, S = 46, X0 = 8, TH = 22, base = 8 + 4 * TH;
      let o = '';
      // 그룹별로 패에 색을 칠하기 위해 종류별 색 목록을 만듦
      const color = Array.from({ length: 10 }, () => []);
      if (s.groups) s.groups.forEach((g, k) => g.forEach(n => color[n].push(k === 0 ? 'path' : 'vis')));
      for (let n = 1; n <= 9; n++) {
        const x = X0 + (n - 1) * S;
        for (let c = 0; c < s.nums[n]; c++) {
          const isAdd = n === s.add && c === s.nums[n] - 1 && s.ok !== null;
          const cls = s.ok === false ? (isAdd ? 'cur' : 'trybad2') : color[n][c] || (isAdd ? 'cur' : '');
          o += `<g class="ac ${isAdd && s.ok ? 'cur' : cls}"><rect x="${x + 4}" y="${base - (c + 1) * TH}" width="${S - 8}" height="${TH - 3}" rx="4"/></g>`;
        }
        o += `<text x="${x + S / 2}" y="${base + 18}" text-anchor="middle" style="font-weight:700">${n}</text>`;
        o += `<text class="cn" x="${x + S / 2}" y="${base + 34}" text-anchor="middle">${s.nums[n]}개</text>`;
      }
      let gy = base + 58;
      if (s.groups) o += `<text class="cap" x="${X0}" y="${gy}" style="font-size:13px">머리 ${s.groups[0].join(' ')} · 몸통 ${s.groups.slice(1).map(g => `[${g.join(' ')}]`).join(' ')}</text>`;
      return `<svg class="anim-svg" viewBox="0 0 ${X0 * 2 + 9 * S} ${gy + 10}" role="img" aria-label="종류별 패 개수">${o}</svg>`;
    },
  };
}
