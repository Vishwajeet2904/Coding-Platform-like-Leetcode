/**
 * Wraps user's LeetCode-style code with a main() that reads stdin
 * so users write just the solution class — exactly like LeetCode.
 */

const CPP_HEADER = `#include<bits/stdc++.h>
using namespace std;
`;

function wrapCpp(userCode, main) {
  return `${CPP_HEADER}${userCode}\n${main}`;
}

function wrapCppWithPrefix(prefix, userCode, main) {
  return `${CPP_HEADER}${prefix}\n${userCode}\n${main}`;
}

const cppMains = {
  'two sum': `int main(){
    int n; cin>>n;
    vector<int> nums(n);
    for(int i=0;i<n;i++) cin>>nums[i];
    int target; cin>>target;
    Solution sol;
    auto res=sol.twoSum(nums,target);
    cout<<"["<<res[0]<<","<<res[1]<<"]"<<endl;
}`,
  'best time': `int main(){
    int n; cin>>n;
    vector<int> prices(n);
    for(int i=0;i<n;i++) cin>>prices[i];
    Solution sol;
    cout<<sol.maxProfit(prices)<<endl;
}`,
  'valid parentheses': `int main(){
    string s; cin>>s;
    Solution sol;
    cout<<(sol.isValid(s)?"true":"false")<<endl;
}`,
  'climbing stairs': `int main(){
    int n; cin>>n;
    Solution sol;
    cout<<sol.climbStairs(n)<<endl;
}`,
  'contains duplicate': `int main(){
    int n; cin>>n;
    vector<int> nums(n);
    for(int i=0;i<n;i++) cin>>nums[i];
    Solution sol;
    cout<<(sol.containsDuplicate(nums)?"true":"false")<<endl;
}`,
  'fibonacci': `int main(){
    int n; cin>>n;
    Solution sol;
    cout<<sol.fib(n)<<endl;
}`,
  'longest substring': `int main(){
    string s; cin>>s;
    Solution sol;
    cout<<sol.lengthOfLongestSubstring(s)<<endl;
}`,
  'coin change': `int main(){
    int n; cin>>n;
    vector<int> coins(n);
    for(int i=0;i<n;i++) cin>>coins[i];
    int amount; cin>>amount;
    Solution sol;
    cout<<sol.coinChange(coins,amount)<<endl;
}`,
  'trapping rain': `int main(){
    int n; cin>>n;
    vector<int> h(n);
    for(int i=0;i<n;i++) cin>>h[i];
    Solution sol;
    cout<<sol.trap(h)<<endl;
}`,
  'largest rectangle': `int main(){
    int n; cin>>n;
    vector<int> h(n);
    for(int i=0;i<n;i++) cin>>h[i];
    Solution sol;
    cout<<sol.largestRectangleArea(h)<<endl;
}`,
  'sliding window maximum': `int main(){
    int n; cin>>n;
    vector<int> nums(n);
    for(int i=0;i<n;i++) cin>>nums[i];
    int k; cin>>k;
    Solution sol;
    auto res=sol.maxSlidingWindow(nums,k);
    cout<<"[";
    for(int i=0;i<(int)res.size();i++){if(i)cout<<",";cout<<res[i];}
    cout<<"]"<<endl;
}`,
  'median of two': `int main(){
    int m; cin>>m;
    vector<int> a(m);
    for(int i=0;i<m;i++) cin>>a[i];
    int n; cin>>n;
    vector<int> b(n);
    for(int i=0;i<n;i++) cin>>b[i];
    Solution sol;
    cout<<fixed<<setprecision(5)<<sol.findMedianSortedArrays(a,b)<<endl;
}`,
  'reverse linked list': {
    prefix: `struct ListNode{int val;ListNode*next;ListNode(int x):val(x),next(nullptr){}};`,
    main: `int main(){
    int n; cin>>n;
    if(n==0){cout<<"[]"<<endl;return 0;}
    vector<int> vals(n);
    for(int i=0;i<n;i++) cin>>vals[i];
    ListNode* head=new ListNode(vals[0]);
    ListNode* cur=head;
    for(int i=1;i<n;i++){cur->next=new ListNode(vals[i]);cur=cur->next;}
    Solution sol;
    ListNode* res=sol.reverseList(head);
    cout<<"[";bool first=true;
    while(res){if(!first)cout<<",";cout<<res->val;first=false;res=res->next;}
    cout<<"]"<<endl;
}`
  },
  'maximum depth': {
    prefix: `struct TreeNode{int val;TreeNode*left,*right;TreeNode(int x):val(x),left(nullptr),right(nullptr){}};`,
    main: `int main(){
    int n; cin>>n;
    if(n==0){cout<<0<<endl;return 0;}
    vector<int> vals(n);
    for(int i=0;i<n;i++) cin>>vals[i];
    if(vals[0]==-1){cout<<0<<endl;return 0;}
    queue<TreeNode*> q;
    TreeNode* root=new TreeNode(vals[0]);
    q.push(root); int i=1;
    while(!q.empty()&&i<n){
        TreeNode* node=q.front();q.pop();
        if(i<n&&vals[i]!=-1){node->left=new TreeNode(vals[i]);q.push(node->left);}i++;
        if(i<n&&vals[i]!=-1){node->right=new TreeNode(vals[i]);q.push(node->right);}i++;
    }
    Solution sol;
    cout<<sol.maxDepth(root)<<endl;
}`
  },
  'merge two sorted': {
    prefix: `struct ListNode{int val;ListNode*next;ListNode(int x):val(x),next(nullptr){}};`,
    main: `int main(){
    int n; cin>>n;
    ListNode* l1=nullptr;
    if(n>0){vector<int> v(n);for(int i=0;i<n;i++)cin>>v[i];l1=new ListNode(v[0]);ListNode*c=l1;for(int i=1;i<n;i++){c->next=new ListNode(v[i]);c=c->next;}}
    int m; cin>>m;
    ListNode* l2=nullptr;
    if(m>0){vector<int> v(m);for(int i=0;i<m;i++)cin>>v[i];l2=new ListNode(v[0]);ListNode*c=l2;for(int i=1;i<m;i++){c->next=new ListNode(v[i]);c=c->next;}}
    Solution sol;
    ListNode* res=sol.mergeTwoLists(l1,l2);
    cout<<"[";bool first=true;
    while(res){if(!first)cout<<",";cout<<res->val;first=false;res=res->next;}
    cout<<"]"<<endl;
}`
  },
  'number of islands': `int main(){
    int r,c; cin>>r>>c;
    vector<vector<char>> grid(r,vector<char>(c));
    for(int i=0;i<r;i++) for(int j=0;j<c;j++){int x;cin>>x;grid[i][j]='0'+x;}
    Solution sol;
    cout<<sol.numIslands(grid)<<endl;
}`,
  'group anagrams': `int main(){
    int n; cin>>n;
    vector<string> strs(n);
    for(int i=0;i<n;i++) cin>>strs[i];
    Solution sol;
    auto res=sol.groupAnagrams(strs);
    for(auto& g:res){
        cout<<"[";
        for(int i=0;i<(int)g.size();i++){if(i)cout<<",";cout<<g[i];}
        cout<<"]";
    }
    cout<<endl;
}`,
  'binary tree level': {
    prefix: `struct TreeNode{int val;TreeNode*left,*right;TreeNode(int x):val(x),left(nullptr),right(nullptr){}};`,
    main: `int main(){
    int n; cin>>n;
    if(n==0){cout<<"[]"<<endl;return 0;}
    vector<int> vals(n);
    for(int i=0;i<n;i++) cin>>vals[i];
    queue<TreeNode*> q;
    TreeNode* root=new TreeNode(vals[0]);
    q.push(root); int i=1;
    while(!q.empty()&&i<n){
        TreeNode* node=q.front();q.pop();
        if(i<n&&vals[i]!=-1){node->left=new TreeNode(vals[i]);q.push(node->left);}i++;
        if(i<n&&vals[i]!=-1){node->right=new TreeNode(vals[i]);q.push(node->right);}i++;
    }
    Solution sol;
    auto res=sol.levelOrder(root);
    cout<<"[";
    for(int j=0;j<(int)res.size();j++){
        if(j)cout<<",";
        cout<<"[";
        for(int k=0;k<(int)res[j].size();k++){if(k)cout<<",";cout<<res[j][k];}
        cout<<"]";
    }
    cout<<"]"<<endl;
}`
  },
  'min stack': `int main(){
    MinStack ms;
    string op;
    while(cin>>op){
        if(op=="push"){int v;cin>>v;ms.push(v);}
        else if(op=="pop") ms.pop();
        else if(op=="top") cout<<ms.top()<<endl;
        else if(op=="getMin") cout<<ms.getMin()<<endl;
    }
}`,
  'word ladder': `int main(){
    string begin,end; cin>>begin>>end;
    int n; cin>>n;
    vector<string> wl(n);
    for(int i=0;i<n;i++) cin>>wl[i];
    Solution sol;
    cout<<sol.ladderLength(begin,end,wl)<<endl;
}`
};

function wrapCode(code, language, problemTitle) {
  const lang = language.toLowerCase();
  const title = problemTitle.toLowerCase();

  if (lang !== 'c++') return code;

  for (const [key, val] of Object.entries(cppMains)) {
    if (title.includes(key)) {
      if (typeof val === 'string') {
        return wrapCpp(code, val);
      } else {
        // val has { prefix, main } — put prefix before user code
        return wrapCppWithPrefix(val.prefix, code, val.main);
      }
    }
  }

  return code;
}

module.exports = { wrapCode };
