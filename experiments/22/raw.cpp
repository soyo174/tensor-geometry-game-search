// C++17. Raw alternating game against the closed formulas, all targets.
// Build with -O3 -fopenmp or without OpenMP for a serial run.
#include <algorithm>
#include <cassert>
#include <cstdint>
#include <cstdlib>
#include <fstream>
#include <iostream>
#include <numeric>
#include <string>
#include <utility>
#include <vector>
using namespace std;
using Word=vector<pair<int,int>>;
using Byte=uint8_t;
int bit(int i){return 1<<i;}
int pop(int x){return __builtin_popcount((unsigned)x);}
struct Net {
  int n=0,A=0,z=0;
  vector<pair<int,int>> e;
  struct Path {
    vector<int> L,R,old,G;
    Word w;
    int at(int i,int d) const {return d ? R[i] : L[i];}
  };
  vector<Path> path;
  int vertex(bool old=false){int u=bit(n++); if(old) A|=u; return u;}
  void edge(int a,int b){e.push_back({a,b});}
  void add(const Word& w){
    Path p; int m=int(w.size());p.w=w;p.G.assign(m+1,0);
    for(int i=0;i<m;i++){
      int l=vertex(),r=vertex();
      p.L.push_back(l);p.R.push_back(r);
      edge(l,r);
      if(i){
        int g=vertex(true);p.G[i]=g;
        edge(p.R[i-1],g);edge(g,l);
      }
      assert(w[i].first>=1+(i>0) && w[i].second>=1+(i+1<m));
      assert(w[i].second>w[i].first);
      int priv=0;
      for(int d=0;d<=1;d++){
        int v=p.at(i,d),c=d?w[i].second:w[i].first;
        int need=c-1-(d?i+1<m:i>0);
        for(int j=0;j<need;j++){int leaf=vertex(true);edge(v,leaf);priv|=leaf;}
      }
      p.old.push_back(priv);
    }
    path.push_back(p);
  }
  void hub(){
    z=vertex(true);
    for(auto&p:path)for(int i=0;i<(int)p.L.size();i++){
      edge(z,p.L[i]);edge(z,p.R[i]);
    }
  }
  int oldNbr(int v) const {
    int b=0;
    for(auto [x,y]: e) if(v==x || v==y)b|=(v^x^y);
    return b & (A^z);
  }
  // Enumerate all permitted first comparisons, tracking real cleared old vertices.
  int minimax(const Path&p,int lo,int hi,int gone) const {
    if(lo==hi)return 0;
    int t=100000;
    for(int i=lo;i<hi;i++){
      int s=oldNbr(p.L[i]),r=oldNbr(p.R[i]);
      int x=1+pop(s&~gone)+minimax(p,lo,i,gone|s);
      int y=1+pop(r&~gone)+minimax(p,i+1,hi,gone|r);
      t=min(t,max(x,y));
    }
    return t;
  }
  vector<int> formula(int S,int H) const {
    int r=pop(A&S),M=0;
    vector<pair<int,int>> blocks;
    for(auto&p:path){
      int m=int(p.L.size());
      auto both=[&](int i){return (S&p.L[i]) && (S&p.R[i]);};
      for(int i=0;i<m;){
        if(!both(i)){i++;continue;}
        int a=i;
        bool bad=(p.G[a]&S);
        do{
          if(S&p.old[i])bad=true;
          ++i; ++M;
        }while(i<m && (S&p.G[i]) && both(i));
        if(S&p.G[i])bad=true;
        if(!bad)blocks.push_back({minimax(p,a,i,0),i-a});
      }
    }
    sort(blocks.begin(),blocks.end());
    vector<int> ans(H+1,r);
    int used=0;
    bool long_block=false;
    for(int h=1;h<=H;h++){
      int q=0; used=0;long_block=false;
      for(auto [t,l]:blocks){
        if(used+t>h-1-(z!=0))break;
        used+=t; ++q;
        if(l>=3)long_block=true;
      }
      int gain=(M>0);
      if(S&z) gain=max(gain,q);
      else if(q){
        bool no_tail=q==(int)blocks.size() && !long_block;
        if(no_tail){
          int all=0;
          for(auto [t,l]:blocks)all+=l;
          no_tail = (all==M);
        }
        gain=q+1-no_tail;
      }
      ans[h]+=gain;
    }
    return ans;
  }
};
struct Options {
  vector<int> give;
  vector<pair<int,int>> ask,force;
};
void test(ofstream& out, const string& name,Net& g,int H){
  assert(g.n<=13);
  int count=bit(g.n);
  vector<Options> opt(count);
  for(int a=0;a<count;a++){
    auto& o=opt[a];
    for(int v=a;v;v&=v-1)o.give.push_back(a^(v&-v));
    for(auto [x,y]:g.e){
      if((a&x)&&(a&y))o.force.push_back({a^x,a^y});
      if(!(a&(x|y)))o.ask.push_back({a|x,a|y});
    }
  }
  long long sums=0,common=0;
  #pragma omp parallel for schedule(static) reduction(+:sums,common)
  for(int s=0;s<count;s++){
    auto prediction=g.formula(s,H);
    vector<Byte> u(count),v(count);
    for(int a=0;a<count;a++)u[a]=Byte(pop(a&s));
    for(int h=0;h<=H;h++){
      if(u[g.A]!=prediction[h]){
        #pragma omp critical
        cerr<<name<<" mismatch h="<<h<<" S="<<s<<" raw="<<int(u[g.A])
            <<" formula="<<prediction[h]<<"\n";
        abort();
      }
      sums+=u[g.A];
      if(s&g.z)common++;
      if(h==H)break;
      for(int a=0;a<count;a++){
        Byte val=u[a];
        const auto& o=opt[a];
        for(int b:o.give)val=max(val,u[b]);
        for(auto [b,c]:o.ask)val=max(val,min(u[b],u[c]));
        for(auto [b,c]:o.force)val=min(val,max(u[b],u[c]));
        v[a]=val;
      }
      u.swap(v);
    }
  }
  out<<name<<','<<(g.z!=0)<<','<<g.n<<','<<g.e.size()<<','<<H<<','<<count
     <<','<<1LL*count*(H+1)<<','<<common<<','<<1LL*count*count*H<<','<<sums<<"\n";
  out.flush();
  cout<<name<<" hub="<<(g.z!=0)<<" n="<<g.n<<" passed "<<count*(H+1)<<"\n";
}
int main(){
  ofstream out("raw.csv");
  out<<"word,hub,n,edges,maxH,targets,value_checks,marked_hub_checks,raw_updates,value_sum\n";
  const vector<pair<string,vector<Word>>> suite{
    {"12",{{{1,2}}}},
    {"23",{{{2,3}}}},
    {"12-23",{{{1,2},{2,3}}}},
    {"23-23",{{{2,3},{2,3}}}},
    {"13-24",{{{1,3},{2,4}}}},
    {"12-34",{{{1,2},{3,4}}}},
    {"12-23-23",{{{1,2},{2,3},{2,3}}}},
    {"12+12",{{{1,2}},{{1,2}}}},
    {"23+12",{{{2,3}},{{1,2}}}},
    {"12-23+12",{{{1,2},{2,3}},{{1,2}}}}
  };
  for(auto& item:suite){
    Net g;
    for(auto& w:item.second)g.add(w);
    test(out,item.first,g,12);
    g.hub();
    test(out,item.first,g,12);
  }
}
