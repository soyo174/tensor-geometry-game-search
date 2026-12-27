// Verify the two answers by enumerating goals and all legal moves.
'use strict';
const assert = require('node:assert/strict');
function check(l) {
  // Bit 0 is the leaf of the left centre. Bits 3, 4 are the leaves on the right.
  const A = 1|8|16, n = 5+2*l, N = 1<<n, edges = [[1,2],[2,4],[4,8],[4,16]];
  for (let i=5; i<n; i+=2) edges.push([1<<i, 2<<i]);
  const pop = new Uint8Array(N), moves = [];
  for (let j=0; j<N; j++) {
    pop[j] = pop[j>>1]+(j&1);
    const pass = [j], ask = [], challenge = [];
    for (let v=j; v; v&=v-1) pass.push(j^(v&-v));
    for (const [a,b] of edges) {
      if ((j&a) && (j&b)) challenge.push(j^a, j^b);
      if (!(j&(a|b))) ask.push(j|a, j|b);
    }
    moves.push([pass, ask, challenge]);
  }
  let v = new Uint8Array(N), w = new Uint8Array(N);
  const best = [Infinity,Infinity], H = l+2;
  for (let s=1; s<N; s++) {
    for (let j=0; j<N; j++) v[j] = pop[j&s];
    for (let t=1; t<=H; t++) {
      for (let j=0; j<N; j++) {
        const [d,r,c] = moves[j];
        let val = 0;
        for (let i=0; i<d.length; i++) val = Math.max(val,v[d[i]]);
        for (let i=0; i<r.length; i+=2) val = Math.max(val,Math.min(v[r[i]],v[r[i+1]]));
        for (let i=0; i<c.length; i+=2) val = Math.min(val,Math.max(v[c[i]],v[c[i+1]]));
        w[j] = val;
      }
      if (t===H) for (let i=0; i<2; i++) {
        if (w[A]>v[A|(2<<i)]) best[i] = Math.min(best[i],pop[s]);
      }
      [v,w] = [w,v];
    }
  }
  assert.deepEqual(best, [2*H-1,Math.max(3,2*H-2)]);
  console.log({H, targets:N-1, left:best[0], right:best[1]});
}
for (let l=0; l<=3; l++) check(l);
