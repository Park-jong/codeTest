// ───────── 1581 락스타 락동호 ─────────
{
  const FF = 2, FS = 3, SF = 1, SS = 2;

  SIMS['Main_1581_락스타락동호'] = {
    summary: `노래가 빠르게/느리게 시작하고 빠르게/느리게 끝나는 네 종류(FF, FS, SF, SS)로 있습니다. 빠르게 시작하는 곡은 빠르게 끝나는 곡 바로 다음에, 느리게 시작하는 곡은 느리게 끝나는 곡 바로 다음에 와야 하고, 빠르게 시작하는 곡이 하나라도 있으면 첫 곡은 빠르게 시작해야 합니다. 앨범에 넣을 수 있는 최대 곡 수를 구합니다.`,
    idea: `FF끼리, SS끼리는 얼마든지 이어 붙일 수 있습니다. 빠른 쪽에서 느린 쪽으로 넘어가려면 FS가, 다시 돌아오려면 SF가 필요해서 FS와 SF는 번갈아 쓰입니다. FS가 있으면 FS·SF를 min(FS, SF)쌍 쓰고, FS가 더 많으면 FS 하나를 더 써서 끝낼 수 있습니다. 여기에 FF와 SS를 모두 끼워 넣습니다. FS가 없으면 빠른 곡으로 시작해야 하니 FF만 쓰고, FF도 없으면 SS를 모두 쓴 뒤 SF 하나를 붙일 수 있습니다.`,
    input: `${FF} ${FS} ${SF} ${SS}`,
    output: '7',
    inputNote: `FF 2곡, FS 3곡, SF 1곡, SS 2곡입니다. FS가 SF보다 많아 FS를 한 곡 더 쓸 수 있습니다.`,
    ranges: [[16, 33]],
    legend: [['path', '앨범에 넣은 곡'], ['dead', '넣지 못한 곡']],
    gen() {
      const rec = recorder();
      const st = { album: [], left: [] };
      const vars = () => [['result', st.res ?? '-']];
      rec.push(16, `FF ${FF}곡, FS ${FS}곡, SF ${SF}곡, SS ${SS}곡이 있습니다.`, st, vars());
      let res;
      if (FS > 0) {
        const pairs = Math.min(FS, SF), extra = FS > SF ? 1 : 0;
        res = (FS > SF ? SF * 2 + 1 : FS * 2) + FF + SS;
        const album = [...Array(FF).fill('FF'), 'FS', ...Array(SS).fill('SS')];
        for (let k = 0; k < pairs; k++) { album.push('SF'); if (k < pairs - 1 || extra) album.push('FS'); }
        if (pairs === 0 && extra) {} // FS 하나만 사용
        Object.assign(st, { album, left: [...Array(FS - pairs - extra).fill('FS'), ...Array(SF - pairs).fill('SF')], res });
        rec.push(23, `FS가 있으므로 FS·SF를 ${pairs}쌍 번갈아 쓰고${extra ? ', FS가 더 많아 FS를 한 곡 더 붙입니다' : ''}. FF ${FF}곡은 빠른 구간에, SS ${SS}곡은 느린 구간에 모두 끼웁니다. ${FS > SF ? `${SF} × 2 + 1` : `${FS} × 2`} + ${FF} + ${SS} = ${res}곡입니다.`, st, vars());
      } else if (FF > 0) {
        res = FF;
        Object.assign(st, { album: Array(FF).fill('FF'), left: [...Array(SF).fill('SF'), ...Array(SS).fill('SS')], res });
        rec.push(25, `FS가 없어 느린 곡으로 넘어갈 수 없습니다. 빠른 곡으로 시작해야 하므로 FF ${FF}곡만 넣습니다.`, st, vars());
      } else {
        res = SS + (SF > 0 ? 1 : 0);
        Object.assign(st, { album: [...Array(SS).fill('SS'), ...(SF > 0 ? ['SF'] : [])], left: Array(Math.max(0, SF - 1)).fill('SF'), res });
        rec.push(29, `빠르게 시작하는 곡이 SF뿐이면 SS를 모두 넣고 마지막에 SF 하나를 붙입니다. ${res}곡입니다.`, st, vars());
      }
      rec.push(32, `최대 ${res}곡을 실을 수 있고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s, W = 50;
      let o = `<text class="cap" x="6" y="18" style="font-size:12px">앨범 순서</text>`;
      s.album.forEach((t, i) => { o += `<g class="ac path"><rect x="${6 + i * (W + 4)}" y="26" width="${W}" height="34" rx="6"/><text x="${6 + i * (W + 4) + W / 2}" y="48" text-anchor="middle" style="font-size:13px">${t}</text></g>`; });
      o += `<text class="cap" x="6" y="88" style="font-size:12px">남은 곡</text>`;
      s.left.forEach((t, i) => { o += `<g class="ac dead"><rect x="${6 + i * (W + 4)}" y="96" width="${W}" height="34" rx="6"/><text x="${6 + i * (W + 4) + W / 2}" y="118" text-anchor="middle" style="font-size:13px">${t}</text></g>`; });
      return `<svg class="anim-svg" viewBox="0 0 ${Math.max(12 + (FF + FS + SF + SS) * (W + 4), 300)} 140" role="img" aria-label="앨범 곡 순서">${o}</svg>`;
    },
  };
}
