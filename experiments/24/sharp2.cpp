/* Direct independent stopping and terminal value tables for the 16-point gadget.
   C++17. 8 target sets x 4 thresholds in one unsigned word.
   Every legal transition on every ownership, no reduction formula. */
#include <array>
#include <cassert>
#include <cstdint>
#include <iostream>
#include <vector>
using namespace std;
using Word=uint32_t;
int main(){
    constexpr int N=1<<16;
    int A=0xff01,S=255;
    vector<pair<int,int>> e;
    auto edge=[&](int i,int j){e.emplace_back(1<<i,1<<j);};
    for(int j=1;j<=2;++j){edge(0,j+2);edge(j+2,j);edge(j,j+4);}
    edge(0,7);
    for(int j=8;j<16;++j)edge(j<11?5:6,j);
    vector<Word> p(N),q(N),v(N),w(N);
    for(int I=0;I<N;I++){
        bool ind=true;
        for(auto [x,y]:e)if((I&x)&&(I&y))ind=false;
        for(int r=0;r<=7;r++){
            int T=r?S^(1<<r):S;
            for(int k=1;k<=4;k++)if(__builtin_popcount(unsigned(I&T))>=k)v[I]|=Word(1)<<(4*r+k-1);
        }
        if(ind)p[I]=v[I];
    }
    cout<<"h   p(full,-c1,-c2,-z1,-z2,-t1,-t2,-w)    v(same)"<<endl;
    for(int h=0;h<=12;h++){
        auto score=[](Word a,int r){return __builtin_popcount((a>>(4*r))&15);};
        cout<<h<<"   ";
        for(int j=0;j<8;j++)cout<<score(p[A],j)<<" ";
        cout<<"   ";
        for(int j=0;j<8;j++)cout<<score(v[A],j)<<(j==7?"":" ");
        cout<<endl;
        if(h==3)for(int j=0;j<=4;j++)assert(score(p[A],j)==(j==0?2:1));
        if(h==9)for(int j=0;j<8;j++)assert(score(p[A],j)==(j==0?3:2));
        if(h==12)break;
        for(int I=0;I<N;I++){
            Word pa=p[I],pb=~Word(0),va=v[I],vb=~Word(0);
            for(int j=I;j;j&=j-1){int t=I^(j&-j);pa|=p[t];va|=v[t];}
            for(auto [x,y]:e){
               if((I&x)&&(I&y)){pb&=p[I^x]|p[I^y];vb&=v[I^x]|v[I^y];}
               if(!(I&(x|y))){pa|=p[I|x]&p[I|y];va|=v[I|x]&v[I|y];}
            }
            q[I]=pa&pb;w[I]=va&vb;
        }
        q.swap(p);w.swap(v);
    }
}
