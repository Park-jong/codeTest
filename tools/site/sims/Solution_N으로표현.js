// ───────── N으로 표현 ─────────
{
  const N = 3, NUMBER = 4;

  SIMS['Solution_N으로표현'] = {
    url: 'https://school.programmers.co.kr/learn/courses/30/lessons/42895',
    summary: `숫자 N과 사칙연산(나눗셈은 몫만)만으로 number를 만들 때 N을 가장 적게 쓰는 횟수를 구합니다. NN, NNN처럼 이어 붙인 수도 쓸 수 있고, 8번보다 많이 써야 하면 -1입니다.`,
    idea: `N, NN, NNN…을 먼저 만들어 두고, 지금 만든 수에 이 수들을 사칙연산으로 붙여 가며 DFS로 넓혀 갑니다. array[x]에 x를 만드는 데 쓴 N의 최소 개수를 적어 두고, 그보다 많거나 같은 개수로 다시 오면 더 내려가지 않습니다.`,
    call: `new Solution_N으로표현().solution(${N}, ${NUMBER})`,
    input: `N = ${N}\nnumber = ${NUMBER}`,
    output: '3',
    inputNote: `limit = N × number = 12라서 1~12만 기록합니다. 33은 12보다 커서 이어 붙인 수는 3 하나뿐입니다. 4 = 3 + 3 / 3이라 답은 3입니다.`,
    ranges: [[8, 40]],
    legend: [['cur', '방금 적은 칸'], ['path', 'number 칸'], ['vis', '이미 적힌 칸']],
    gen() {
      const limit = N * NUMBER, arr = Array(limit + 1).fill(null), expr = Array(limit + 1).fill(''), list = [];
      const st = { arr, expr, cur: -1, list, prev: null };
      const rec = recorder();
      const vars = () => [['list', `[${list.join(', ')}]`], ['array[4]', arr[NUMBER] ?? '∞']];
      for (let num = N; num <= limit; num = num * 10 + N) { list.push(num); rec.push(16, `이어 붙인 수 ${J(num, '을/를')} list에 넣습니다. 다음 수 ${num * 10 + N}은 limit ${limit}보다 커서 멈춥니다.`, st, vars()); }
      const wrap = e => /[+\-]/.test(e) ? `(${e})` : e;
      const f = (num, d, e) => {
        if (d > 9 || num > limit || num <= 0 || (arr[num] != null && arr[num] <= d)) return;
        st.prev = arr[num]; arr[num] = d; expr[num] = e; st.cur = num;
        rec.push(30, st.prev == null ? `${num} = ${e}: N을 ${d}번 써서 처음 만들었습니다. array[${num}] = ${d}.` : `${num} = ${e}: 전에는 ${st.prev}번이 필요했는데 ${d}번으로 줄어서 다시 적고 이 수에서 다시 넓혀 갑니다.`, st, vars());
        list.forEach((n, i) => {
          const dd = d + i + 1;
          f(num + n, dd, `${e} + ${n}`); f(num - n, dd, `${e} - ${n}`); f(n - num, dd, `${n} - ${wrap(e)}`);
          f(num * n, dd, `${wrap(e)} × ${n}`); f(Math.trunc(num / n), dd, `${wrap(e)} / ${n}`); f(Math.trunc(n / num), dd, `${n} / ${wrap(e)}`);
        });
      };
      list.forEach((x, i) => f(x, i + 1, String(x)));
      st.cur = -1; st.prev = null;
      rec.push(23, `탐색이 끝났습니다. array[${NUMBER}] = ${arr[NUMBER]} (${NUMBER} = ${expr[NUMBER]})이라 반환값은 ${arr[NUMBER]}이고, 실제 실행 결과와 같습니다.`, st, vars());
      return rec.frames;
    },
    draw(f) {
      const s = f.s;
      return arraySvg(s.arr.slice(1), {
        base: 1,
        caption: s.cur > 0 ? `${s.cur} = ${s.expr[s.cur]}  (N ${s.arr[s.cur]}개${s.prev != null ? `, 전에는 ${s.prev}개` : ''})` : `칸 = 그 수를 만드는 데 쓴 N의 최소 개수`,
        cls: i => i + 1 === s.cur ? 'cur' : i + 1 === NUMBER ? 'path' : s.arr[i + 1] != null ? 'vis' : 'blank',
      });
    },
  };
}
