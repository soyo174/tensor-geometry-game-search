// Explicit 10-vertex tree for a common-versus-individual deadline test.
#include "../23/game.hpp"
int main(){
    Edges es={{0,1},{0,2},{0,3},{0,4},{1,5},{1,6},{2,7},{7,8},{8,9}};
    const Graph g(10,es);
    constexpr int A=552,S=503,R=A&S,B=S^R;
    ofstream csv("choice.csv");
    csv<<"mask,new,p2,p3,p4,v2,v3,v4,v5\n";
    for(int a=B;;a=(a-1)&B){
        int T=R|a;
        Column v=raw(g,T,12)[A],p=stable(g,T,12)[A];
        auto first=[](Column x,int q){
            for(int h=0;h<=12;h++)if(x[h]>=q)return h;
            return -1;
        };
        csv<<a<<','<<cnt(a);
        for(int q=2;q<=4;q++)csv<<','<<first(p,q);
        for(int q=2;q<=5;q++)csv<<','<<first(v,q);
        csv<<'\n';
        if(cnt(a)>=6||v[2]>=3&&cnt(a)==4){
          cout<<"targets";
          EACH(x,a)cout<<" "<<ix(x);
          cout<<" | p";
          for(int h=0;h<9;h++)cout<<" "<<int(p[h]);
          cout<<" | v";
          for(int h=0;h<9;h++)cout<<" "<<int(v[h]);cout<<"\n";
        }
        if(!a)break;
    }
}
