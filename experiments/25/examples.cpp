// Score every target on the four-cycle with a leaf (with and without
// a scored old universal vertex) and on the seven-cycle. Raw game only.
#include "../23/game.hpp"
int main(){
    ofstream f("examples.csv");
    f<<"graph,n,A,S,v0,v1,v2,v3,v4,v5,v6,v7,v8\n";
    Edges E={{0,1},{1,2},{2,3},{3,0},{0,4}};
    for(int id=0;id<=2;id++){
       if(id==1)for(int i=0;i<5;i++)E.emplace_back(5,i);
       if(id==2){E.clear();for(int i=0;i<7;i++)E.emplace_back(i,(i+1)%7);}
       Graph g(5+id,E);
       int A=(id==1?32:0),jump=0;
       for(int S=0;S<=g.V;S++){
          Column v=raw(g,S,8)[A];
          f<<id<<','<<g.n<<','<<A<<','<<S;
          for(int i=0;i<=8;i++)f<<','<<int(v[i]);
          f<<'\n';
          if(v[6]>v[5])jump++;
          if(S==g.V){
             cout<<id<<" full";
             for(int i=0;i<=8;i++)cout<<' '<<int(v[i]);
             cout<<" jumps_6 "<<jump<<'\n';
             if(!id)assert(v[4]==2&&v[5]==2);
             if(id==1)assert(v[5]==2&&v[6]==3);
             if(id==2)assert(v[5]==3&&v[6]==4&&jump==1);
          }
       }
    }
}
