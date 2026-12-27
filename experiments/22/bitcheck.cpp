/* Alternative raw-rule audit of paper 22. C++17, no dependencies.
   Direct game recurrence on 64 (target,score threshold) predicates at once.
   All ownership states, h=0..15. Targets are a systematic sample. */
#include <cstdlib>
#include <algorithm>
#include <array>
#include <cstdint>
#include <iostream>
#include <random>
#include <set>
#include <vector>
using namespace std;
using U=uint64_t;
constexpr int H=15;
int pop(int m){return __builtin_popcount(unsigned(m));}
struct Chain { int l,r,old[2]={},a,b; };
struct Graph {
  vector<Chain> chain;
  vector<int> edges;
  int n=0,A=0,z=0,centers=0,inner=0;
  int make(int &where){int u=1<<n++;where|=u;return u;}
  void link(int u,int v){edges.push_back(u|v);}
  void add(vector<pair<int,int>> word){
    int prior=0;
    for(int i=0;i<int(word.size());++i){
      auto [a,b]=word[i];
      Chain c;
      c.a=a;c.b=b;c.l=make(centers);c.r=make(centers);link(c.l,c.r);
      if(prior){link(prior,c.l);c.old[0]|=prior;}
      for(int j=(prior!=0);j<a-1;j++){int p=make(A);link(p,c.l);c.old[0]|=p;}
      prior=0;
      for(int j=0;j<b-1;j++){
        int p=make(A);link(p,c.r); c.old[1]|=p;
        if(!j && i+1<int(word.size())) inner|=(prior=p);
      }
      chain.push_back(c);
    }
  }
  void hub(){
    z=make(A);
    for(auto c:chain){link(z,c.l);link(z,c.r);}
  }
  int price(int i,int j,int u=0,int v=0)const{
    int best=100000;
    for(int k=i;k<=j;k++){
      int a=chain[k].a+(i==k?-u:price(i,k-1,u,1));
      int b=chain[k].b+(j==k?-v:price(k+1,j,1,v));
      best=min(best,max(a,b));
    }
    return best;
  }
  array<int,H+1> prediction(int S)const{
    array<int,H+1> answer={};
    vector<int> fees;
    int M=0,count=0;bool large=false;
    auto both=[&](int i){return i<int(chain.size())&&(S&chain[i].l)&&(S&chain[i].r);};
    for(int i=0;i<int(chain.size());i++)M+=both(i);
    for(int i=0;i<int(chain.size());i++){
      if(!both(i))continue;
      int j=i,old=chain[i].old[0]|chain[i].old[1];
      while(both(j+1)&&(S&chain[j].old[1]&chain[j+1].old[0])){
        ++j;old|=chain[j].old[0]|chain[j].old[1];
      }
      if(pop(old&S)==j-i){
        fees.push_back(price(i,j)); count+=j-i+1;large|=(j-i>=2);
      }
      i=j;
    }
    sort(fees.begin(),fees.end());
    int r=pop(A&S);
    answer[0]=r;
    for(int h=1;h<=H;h++){
      int rest=h-1-(z!=0),q=0;
      for(int c:fees){if(rest<c)break;rest-=c;++q;}
      bool except=(q==int(fees.size())&&M==count&&!large);
      answer[h]=r+(S&z?max(int(M>0),q):(q?q+1-int(except):int(M>0)));
    }
    return answer;
  }
};
struct Case {int S,k;array<int,H+1> answer;};
struct Row {int ask[32],force[32],give[24],na=0,nf=0,ng=0;};
int run(Graph g, int id){
  if (g.n>24 || g.edges.size()>32) exit(3);
  int N=1<<g.n;
  // All subsets of shared old targets with all pairs, plus a missing
  // center or a private old target in every position. Add random targets.
  set<int> ss;
  mt19937 rnd(530+id);
  for(int m=g.inner;;m=(m-1)&g.inner){
    int S=g.centers|m; ss.insert(S);
    for(int u=1;u<N;u<<=1) if(!(u&(g.inner|g.z)))ss.insert(S^u);
    if(!m)break;
  }
  for(int i=0;i<60;i++)ss.insert((rnd()&(N-1))&~g.z);
  if(g.z){auto prev=ss;for(int s:prev)ss.insert(s|g.z);}
  vector<Case> todo;
  for(int S:ss){
    auto v=g.prediction(S);
    // At predicted value and one higher over the entire horizon.
    set<int> ks;
    for(int score:v){ks.insert(score);ks.insert(score+1);}
    for(int k:ks)todo.push_back({S,k,v});
  }
  vector<Row> rules(N);
  for(int I=0;I<N;I++){
    auto &r=rules[I];
    for(int j=I;j;j&=j-1)r.give[r.ng++]=I^(j&-j);
    for(int e:g.edges){
      if((e&I)==e)r.force[r.nf++]=e;
      if(!(e&I))r.ask[r.na++]=e;
    }
  }
  for(int base=0;base<int(todo.size());base+=64){
    int len=min(64,int(todo.size())-base);
    vector<U> f(N),d(N);
    for(int I=0;I<N;I++) {
      U m=0;
      for(int b=0;b<len;b++){
        auto &c=todo[base+b];
        m|=U(pop(I&c.S)>=c.k)<<b;
      }
      f[I]=m;
    }
    for(int h=0;h<=H;h++){
      for(int b=0;b<len;b++){
        auto &c=todo[base+b];
        if(((f[g.A]>>b)&1)!=(c.answer[h]>=c.k)){
          cerr<<"mismatch id="<<id<<" S="<<c.S<<" h="<<h<<" k="<<c.k<<" predicted="<<c.answer[h]<<endl;
          exit(2);
        }
      }
      if(h==H)break;
      for(int I=0;I<N;I++){
        auto &r=rules[I];
        U a=f[I];
        for(int j=0;j<r.ng;j++)a|=f[r.give[j]];
        for(int j=0;j<r.na;j++){
          int e=r.ask[j],u=e&-e;
          a|=f[I|u]&f[I|(e-u)];
        }
        for(int j=0;j<r.nf;j++){
          int e=r.force[j],u=e&-e;
          a&=f[I^u]|f[I^(e-u)];
        }
        d[I]=a;
      }
      f.swap(d);
    }
  }
  cout<<"case="<<id<<" n="<<g.n<<" hub="<<bool(g.z)<<" targets="<<ss.size()<<" predicates="<<todo.size()<<" comparisons="<<(H+1)*ss.size()<<" OK"<<endl;
  return (H+1)*ss.size();
}
int main(){
  int sum=0,id=0;
  for(vector<vector<pair<int,int>>> words : vector<vector<vector<pair<int,int>>>>{
      {{{1,2},{2,3},{2,3},{2,3}}},
      {{{1,2},{2,3}},{{1,2},{2,3}}},
      {{{1,2},{2,4},{3,4}}},
      {{{1,2},{2,3},{2,3}},{{1,1}}},
      {{{1,2},{2,3}},{{1,1}},{{1,1}},{{1,1}}}
    }){
    Graph g;
    for(auto word:words)g.add(word);
    sum+=run(g,++id);
    if(words.back().back().second>1){
      g.hub();sum+=run(g,++id);
    }
  }
  cout<<"TOTAL exact value checks="<<sum<<endl;
}
