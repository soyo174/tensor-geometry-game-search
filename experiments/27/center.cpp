// Local certificate for the no-template case, using paper 24 (4).
// N = new target, O = old vertex (may be marked), _ = unmarked old.
// p and q in this file count exterior slots of costs 2 and 4.
// need is the total independent gain required. ext is the length of the
// sorted prefix still available. Keeping k-1 drops a most expensive slot.
#include <algorithm>
#include <cassert>
#include <iostream>
#include <string>
#include <unordered_map>
#include <utility>
#include <vector>
using namespace std;
int H,p,q,need,ext,T,A,target0;
int wrap, calls;
unordered_map<int,int> memo;
int formula(int j){return j<0?0:2*min(j,p)+4*max(0,j-p);}
int pop(int a){return __builtin_popcount((unsigned)a);}
int lowbit(int a){return a&-a;}
bool win(int a, int t){
 // The option to stop here includes the cost of all needed exterior slots.
 int j=need+target0-pop(a&T);
 if (j<=ext && t+formula(j)<H)return true;
 if (t+max(0,j)>=H)return false;
 // At most 23 physical vertices and 22 turns, so 5 low bits suffice.
 int key=(a<<5)|t;
 auto it=memo.find(key);if(it!=memo.end())return it->second;
 int empty=T&~a;
 int edges=empty&(empty>>1);
 if(wrap&&(empty&1)&&(empty&wrap))edges|=wrap;
 while(edges){
  int z=lowbit(edges);edges^=z;
  bool good=true;
  for(int bit:{z,z==wrap?1:z<<1}){
    int adj=(bit<<1)|(bit>>1);
    if(wrap&&bit==1)adj|=wrap;
    if(wrap&&bit==wrap)adj|=1;
    int lost=a&adj;
    if(!win((a^lost)|bit,t+1+pop(lost))){good=false;break;}
  }
  if(good){memo[key]=1;return true;}
 }
 memo[key]=0;return false;
}
bool test(int t,int e){
  T=t;ext=e;target0=pop(A&T);memo.clear();calls++;return win(A,0);
}
string arm(int i){
 if(i==4)return "ONNN_";
 if(i==5)return "ONN";
 string y="";for(int j=0;j<i;j++)y+="ONN";return y+"_";
}
int main(){
 int start=4;
 for(H=start;H<=22;H+=2){
  int tested=0,full=0,still=0,bad=0;calls=0;
  for(p=0;2*p<H;p++)for(q=0;2*p+4*q<H;q++){
    int k=p+q;
    int spare=H-1-formula(k);
    int Xmin=3*H-3-2*p-8*q;
    if(Xmin>21)continue;
    vector<pair<string,bool>> forms;
    for(int l=0;l<=5;l++){
       forms.push_back({"NN"+arm(l),false});
       for(int r=l;r<=5;r++){
        string s=arm(l);reverse(s.begin(),s.end());forms.push_back({s+"NNN"+arm(r),false});
       }
    }
    forms.push_back({"NN",false});
    forms.push_back({"_NNNNN_",false});
    forms.push_back({"NNNONNNO",true});
    string cyc="NNNO";
    for(int i=0;i<=3;i++,cyc+="NNO")forms.push_back({cyc,true});
    for(auto [s,ring]:forms){
      assert(s.size()<=23);
      wrap=ring?1<<(s.size()-1):0;
      int O=0,N=0;A=0;
      for(int i=0;i<(int)s.size();i++){
        int bit=1<<i;
        if(s[i]=='N')N|=bit;
        else {A|=bit;if(s[i]=='O')O|=bit;}
      }
      if(pop(N|O)<Xmin)continue;
      for(int t=O;;t=(t-1)&O){
        if(pop(N|t)>=Xmin)for(int j=1;j<=spare;j++){
          need=k+j;tested++;
          if(!test(N|t,k))continue;
          full++;
          if(k&&test(N|t,k-1))continue;
          still++;
          bool small=false;
          for(int z=N;z;z^=lowbit(z))if(test((N|t)^lowbit(z),k)){small=true;break;}
          if(!small){
            if(++bad<12)cout<<"bad "<<H<<' '<<p<<' '<<q<<' '<<j<<' '<<s<<' '<<t<<'\n';
          }
        }
        if(!t)break;
      }
    }
  }
  cout<<"H="<<H<<" tested="<<tested<<" full="<<full<<" need-last="<<still<<" bad="<<bad<<" calls="<<calls<<endl;
  if(bad)return 1;
 }
}
