// ───────── 20008 몬스터를 처치하자! ─────────
{
  const HP = 50, SK = [[1, 10], [3, 35]], N = SK.length;

  SIMS['Main_20008_몬스터를처치하자'] = {
    summary: `스킬 N개(N ≤ 5)마다 대기 시간 C와 대미지 D가 있습니다. 한 번에 한 스킬만 1초 동안 쓸 수 있고, 쓰기 시작한 때부터 C초가 지나야 같은 스킬을 다시 쓸 수 있습니다. 체력 HP인 몬스터를 처치하는 최소 시간을 구합니다.`,
    idea: `매초 "지금 쓸 수 있는 스킬 중 하나를 쓴다"를 모두 해 보는 백트래킹입니다. 쓸 수 있는 스킬이 하나도 없으면 가장 먼저 풀리는 시각으로 건너뜁니다. 스킬마다 다시 쓸 수 있는 시각을 바꿨다가 돌아올 때 되돌리고, 지금 시각이 이미 찾은 최소 시간 이상이면 더 보지 않습니다.`,
    input: `${N} ${HP}\n${SK.map(s => s.join(' ')).join('\n')}`,
    output: '3',
    inputNote: `체력 50, 스킬 2개입니다. 백트래킹은 1번 스킬(대미지 10)만 계속 쓰는 경우부터 보기 때문에, 2번 스킬(대미지 35)을 섞는 순서를 찾으며 최소 시간이 점점 줄어듭니다.`,
    ranges: [[23, 24], [29, 60]],
    legend: [['path', '그 초에 쓴 스킬'], ['pathsoft', '대기 중']],
    gen() {
      const can = Array(N).fill(0);
      let min = Infinity, leaves = 0;
      const seq = [];
      const rec = recorder();
      const st = { seq: [], T: 0 };
      const vars = () => [['minTime', min === Infinity ? '∞' : min], ['처치한 경우 수', leaves]];
      rec.push(23, `시각 0, 체력 ${HP}에서 시작해 매초 쓸 수 있는 스킬을 하나씩 골라 봅니다. 최소 시간이 바뀌는 순간을 보여 줍니다.`, st, vars());
      const attack = (time, hp) => {
        if (min <= time) return;
        if (hp <= 0) {
          leaves++;
          min = time;
          Object.assign(st, { seq: seq.map(x => x.slice()), T: time });
          rec.push(34, `${seq.filter(x => x[1] >= 0).map(([t, i]) => `${t}초 ${i + 1}번`).join(', ')} 순서로 쓰면 시각 ${time}에 체력이 0 이하가 됩니다. 최소 시간을 ${J(time, '으로/로')} 바꿉니다.`, st, vars());
          return;
        }
        let near = Infinity, used = false;
        for (let i = 0; i < N; i++) {
          if (can[i] <= time) {
            used = true;
            const tmp = can[i];
            can[i] = time + SK[i][0];
            seq.push([time, i]);
            attack(time + 1, hp - SK[i][1]);
            seq.pop();
            can[i] = tmp;
          } else near = Math.min(near, can[i]);
        }
        if (!used) { seq.push([time, -1, near]); attack(near, hp); seq.pop(); }
      };
      attack(0, HP);
      Object.assign(st, {});
      rec.push(24, `모든 순서를 확인했습니다. 몬스터를 처치하는 최소 시간은 ${min}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, T = Math.max(s.T, 1), CW = Math.min(40, Math.floor(420 / T)), X0 = 96, RH = 34, Y0 = 26;
      let o = '';
      for (let t = 0; t < T; t++) o += `<text class="cn" x="${X0 + t * CW + CW / 2}" y="${Y0 - 8}" text-anchor="middle">${t}</text>`;
      const use = Array.from({ length: N }, () => Array(T).fill(''));
      const wait = Array(T).fill(false);
      s.seq.forEach(([t, i, until]) => {
        if (i < 0) { for (let k = t; k < until && k < T; k++) wait[k] = true; return; }
        if (t < T) use[i][t] = 'path';
        for (let k = t + 1; k < t + SK[i][0] && k < T; k++) if (!use[i][k]) use[i][k] = 'pathsoft';
      });
      let hp = HP;
      const hpAt = Array(T + 1).fill(null); hpAt[0] = HP;
      s.seq.forEach(([t, i]) => { if (i >= 0) { hp -= SK[i][1]; hpAt[t + 1] = hp; } });
      SK.forEach(([c, d], i) => {
        const y = Y0 + i * RH;
        o += `<text class="cap" x="6" y="${y + RH / 2 + 3}" style="font-size:12px">${i + 1}번 (C${c}, D${d})</text>`;
        for (let t = 0; t < T; t++) { const cls = use[i][t] || (wait[t] ? 'trybad2' : ''); o += `<g class="ac ${cls}"><rect x="${X0 + t * CW + 1}" y="${y + 2}" width="${CW - 2}" height="${RH - 4}" rx="4"/></g>`; }
      });
      const y = Y0 + N * RH + 6;
      o += `<text class="cap" x="6" y="${y + 14}" style="font-size:12px">체력</text>`;
      let last = HP;
      for (let t = 0; t <= T; t++) { if (hpAt[t] != null) last = hpAt[t]; if (t > 0 && hpAt[t] != null) o += `<text class="cn" x="${X0 + t * CW}" y="${y + 14}" text-anchor="middle" style="font-weight:700">${hpAt[t]}</text>`; }
      return `<svg class="anim-svg" viewBox="0 0 ${X0 + T * CW + 20} ${y + 24}" role="img" aria-label="스킬 사용 시간표">${o}</svg>`;
    },
  };
}
