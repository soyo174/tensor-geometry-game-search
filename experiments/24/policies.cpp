#include "../23/game.hpp"
// Compare two candidate action restrictions to exact p on every labelled set of each tree.
constexpr int H=10;
struct Stats{
 long long graphs=0,tests=0,old=0,mon=0;
 string x,y;
 void add(const Stats& t){graphs+=t.graphs;tests+=t.tests;old+=t.old;mon+=t.mon;if(x.empty())x=t.x;if(y.empty())y=t.y;}
};
struct test{
 const Graph& g;
 int S,A,B;
 vector<Column> f;
 int fresh(int I,int t){
    auto &v=f[I][t];if(v>=0)return v;
    int ans=cnt(S&I);
    for(int e:g.edges)if(!(e&I)&&!(e&~B)){
        int cur=100;
        EACH(z,e){
            int m=g.N(z),d=cnt(m&I)+1;
            if(d>t){cur=-1;break;}
            cur=min(cur,fresh((I&~m)|z,t-d));
        }
        ans=max(ans,cur);
    }
    return v=ans;
 }
 int policy(int J,int t){
    auto &v=f[J][t];if(v>=0)return v;
    int I=J|(A&~g.N(J));int ans=cnt(S&I);
    for(int e:g.edges)if(!(e&J)&&!(e&~B)){
        if(g.N(J)&e)continue;
        int cur=100;
        EACH(z,e){
            int m=g.N(z),next=J&~m;
            int d=cnt(m&I)+1;
            if(d>t){cur=-1;break;}
            cur=min(cur,policy(next|z,t-d));
        }
        ans=max(ans,cur);
    }
    return v=ans;
 }
 void run(){
 Stats o;o.graphs=1;
 for(S=0;S<=g.V;S++){
    auto p=stable(g,S,H);
    for(A=0;A<=g.V;A++)if(!(g.N(A)&A)){
      B=S&~A;if(!(g.N(B)&B))continue;
      o.tests++;
      if(p[A][H]==cnt(S&A))continue;
      for(bool mon:{true,false}){
       bool mismatch=false;
       if(!mon)for(auto& row:f)row.fill(-1);
       for(int i=B;;i=(i-1)&B){f[i].fill(-1);if(!i)break;}
       for(int t=1;t<=H;t++)if((mon?policy(0,t):fresh(A,t))!=p[A][t]){
        mismatch=true;
        auto& first=mon?o.y:o.x;
        if(first.empty()){
           first="A="+to_string(A)+" S="+to_string(S)+" t="+to_string(t)+" val="+to_string(p[A][t])+" q="+to_string(mon?policy(0,t):fresh(A,t))+" edges=";
           for(int e:g.edges)first+=to_string(ix(lo(e)))+"-"+to_string(ix(e^lo(e)))+",";
        }
        if(mon)o.mon++;else o.old++;
        break;
       }
       if(!mismatch)break;
      }
    }
 }
 result=o;
 }
 Stats result;
 test(const Graph& g):g(g),f(g.V+1){run();}
};
int main(){
 vector<Edges> trees(1);
 for(int n=2;n<=11;n++){
    trees=grow(trees,n);vector<Stats> a(trees.size());
    #pragma omp parallel for schedule(dynamic,1)
    for(int i=0;i<int(trees.size());i++)a[i]=test(Graph(n,trees[i])).result;
    Stats t;for(auto &s:a)t.add(s);
    cout<<n<<" graphs="<<t.graphs<<" tests="<<t.tests<<" mon="<<t.mon<<(t.y.empty()?"":" "+t.y)<<" no_reacquisition="<<t.old<<(t.x.empty()?"":" "+t.x)<<endl;
 }
}
