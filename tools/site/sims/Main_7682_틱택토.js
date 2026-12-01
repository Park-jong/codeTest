// ───────── 7682 틱택토 ─────────
{
  const BOARDS = ['XOXOXOXOX', 'XXXOO....', 'XXOOOX.X.', 'XXX...OOO', 'XOXXOOOXX'];
  const LINES = [7, 56, 448, 73, 146, 292, 84, 273];

  SIMS['Main_7682_틱택토'] = {
    summary: `3×3 틱택토는 X가 먼저 두고 O와 번갈아 두며, 한 줄(가로·세로·대각선)을 먼저 채우거나 판이 가득 차면 끝납니다. 판의 상태가 여러 개 주어질 때(마지막 줄은 end), 각 판이 게임이 끝난 상태로 실제로 나올 수 있으면 valid, 아니면 invalid를 출력합니다.`,
    idea: `X와 O의 칸을 9비트 수로 만들고 8개 줄의 비트 마스크와 AND해 빙고인지 봅니다. 나올 수 있는 끝 상태는 세 가지뿐입니다: X만 빙고이고 X가 O보다 하나 많을 때(X가 마지막에 둠), O만 빙고이고 개수가 같을 때(O가 마지막에 둠), 아무도 빙고가 아니고 판이 가득 찼으며 X가 하나 많을 때입니다.`,
    input: `${BOARDS.join('\n')}\nend`,
    output: 'valid\nvalid\ninvalid\ninvalid\nvalid',
    inputNote: `판 5개입니다. 한 줄이 판 하나를 왼쪽 위부터 행 순서로 적은 것입니다.`,
    ranges: [[9, 50]],
    legend: [['path', '완성된 줄'], ['win', 'valid'], ['dead', 'invalid']],
    gen() {
      const rec = recorder(), out = [];
      const st = { b: '', lines: [], ok: null, idx: 0 };
      const vars = () => [['출력', listText(out, 5)]];
      BOARDS.forEach((b, idx) => {
        let xc = 0, oc = 0, xb = 0, ob = 0;
        for (let i = 0; i < 9; i++) { if (b[i] === 'X') { xc++; xb += 1 << i; } else if (b[i] === 'O') { oc++; ob += 1 << i; } }
        const xl = LINES.filter(m => (xb & m) === m), ol = LINES.filter(m => (ob & m) === m), xB = xl.length > 0, oB = ol.length > 0;
        let ok = false, why, line = 34;
        if (xB && !oB && xc === oc + 1) { ok = true; line = 29; why = 'X만 빙고이고 X가 하나 많아 X가 마지막 수로 이긴 판입니다'; }
        else if (oB && !xB && xc === oc) { ok = true; line = 31; why = 'O만 빙고이고 개수가 같아 O가 마지막 수로 이긴 판입니다'; }
        else if (!xB && !oB && xc + oc === 9 && xc === oc + 1) { ok = true; line = 33; why = '빙고 없이 판이 가득 찬 무승부입니다'; }
        else if (xB && oB) why = '두 사람이 모두 빙고일 수는 없습니다';
        else if (!xB && !oB) why = '아무도 이기지 않았는데 빈칸이 남아 게임이 아직 끝나지 않았습니다';
        else why = `${xB ? 'X' : 'O'}가 빙고인데 개수가 맞지 않습니다`;
        out.push(ok ? 'valid' : 'invalid');
        Object.assign(st, { b, lines: [...xl, ...ol], ok, idx, xc, oc });
        rec.push(line, `${idx + 1}번째 판: X ${xc}개, O ${oc}개, 빙고 ${xB ? 'X' : ''}${xB && oB ? '와 ' : ''}${oB ? 'O' : ''}${!xB && !oB ? '없음' : ''}. ${why}. → ${out[out.length - 1]}`, st, vars());
      });
      rec.push(36, `end를 만나 멈추고 결과를 출력합니다. 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      const on = i => s.lines.some(m => (m >> i) & 1);
      const grid = gridSvg(3, 3, i => ({ cls: on(i) ? 'path' : '', t: s.b[i] === '.' ? '' : s.b[i] })).replace(/^<svg[^>]*>/, '').replace(/<\/svg>$/, '');
      return `<svg class="anim-svg" viewBox="0 0 300 200" role="img" aria-label="틱택토 판"><g transform="translate(10,22)">${grid}</g><text class="cap" x="10" y="14">${s.idx + 1}번째 판</text><g class="ac ${s.ok ? 'win' : 'dead'}"><rect x="200" y="80" width="90" height="40" rx="8"/><text x="245" y="106" text-anchor="middle">${s.ok ? 'valid' : 'invalid'}</text></g></svg>`;
    },
  };
}
