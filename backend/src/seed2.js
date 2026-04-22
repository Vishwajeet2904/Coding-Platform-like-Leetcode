require('dotenv').config();
const mongoose = require('mongoose');
const Problem = require('./src/models/problem');
const User = require('./src/models/user');

const problems = [
  {
    title: "Group Anagrams",
    description: "Given an array of strings strs, group the anagrams together. You can return the answer in any order.\nAn Anagram is a word or phrase formed by rearranging the letters of a different word or phrase, typically using all the original letters exactly once.",
    difficulty: "medium", tags: "array",
    visibleTestCases: [
      { input: 'strs = ["eat","tea","tan","ate","nat","bat"]', output: '[["bat"],["nat","tan"],["ate","eat","tea"]]', explanation: "Group strings that are anagrams of each other." },
      { input: 'strs = [""]', output: '[[""]]', explanation: "Single empty string." }
    ],
    hiddenTestCases: [
      { input: 'strs = ["a"]', output: '[["a"]]' },
      { input: 'strs = ["abc","bca","cab","xyz","zyx"]', output: '[["abc","bca","cab"],["xyz","zyx"]]' },
      { input: 'strs = ["",""]', output: '[["",""]]' }
    ],
    startCode: [
      { language: "C++", initialCode: "class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        // Write your code here\n    }\n};" },
      { language: "Java", initialCode: "class Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        // Write your code here\n    }\n}" },
      { language: "JavaScript", initialCode: "function groupAnagrams(strs) {\n    // Write your code here\n}" }
    ],
    referenceSolution: [
      { language: "C++", completeCode: "class Solution {\npublic:\n    vector<vector<string>> groupAnagrams(vector<string>& strs) {\n        unordered_map<string,vector<string>> mp;\n        for(auto& s : strs) {\n            string key = s; sort(key.begin(), key.end());\n            mp[key].push_back(s);\n        }\n        vector<vector<string>> res;\n        for(auto& p : mp) res.push_back(p.second);\n        return res;\n    }\n};" },
      { language: "Java", completeCode: "import java.util.*;\nclass Solution {\n    public List<List<String>> groupAnagrams(String[] strs) {\n        Map<String,List<String>> mp = new HashMap<>();\n        for(String s : strs) {\n            char[] c = s.toCharArray(); Arrays.sort(c);\n            String key = new String(c);\n            mp.computeIfAbsent(key, k -> new ArrayList<>()).add(s);\n        }\n        return new ArrayList<>(mp.values());\n    }\n}" },
      { language: "JavaScript", completeCode: "function groupAnagrams(strs) {\n    const mp = {};\n    for(const s of strs) {\n        const key = s.split('').sort().join('');\n        if(!mp[key]) mp[key] = [];\n        mp[key].push(s);\n    }\n    return Object.values(mp);\n}" }
    ]
  },
  {
    title: "Longest Substring Without Repeating Characters",
    description: "Given a string s, find the length of the longest substring without repeating characters.",
    difficulty: "medium", tags: "array",
    visibleTestCases: [
      { input: 's = "abcabcbb"', output: "3", explanation: 'The answer is "abc", with the length of 3.' },
      { input: 's = "bbbbb"', output: "1", explanation: 'The answer is "b", with the length of 1.' }
    ],
    hiddenTestCases: [
      { input: 's = "pwwkew"', output: "3" },
      { input: 's = ""', output: "0" },
      { input: 's = "dvdf"', output: "3" }
    ],
    startCode: [
      { language: "C++", initialCode: "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        // Write your code here\n    }\n};" },
      { language: "Java", initialCode: "class Solution {\n    public int lengthOfLongestSubstring(String s) {\n        // Write your code here\n    }\n}" },
      { language: "JavaScript", initialCode: "function lengthOfLongestSubstring(s) {\n    // Write your code here\n}" }
    ],
    referenceSolution: [
      { language: "C++", completeCode: "class Solution {\npublic:\n    int lengthOfLongestSubstring(string s) {\n        unordered_map<char,int> mp;\n        int res=0, l=0;\n        for(int r=0;r<s.size();r++) {\n            if(mp.count(s[r])) l=max(l,mp[s[r]]+1);\n            mp[s[r]]=r;\n            res=max(res,r-l+1);\n        }\n        return res;\n    }\n};" },
      { language: "Java", completeCode: "import java.util.*;\nclass Solution {\n    public int lengthOfLongestSubstring(String s) {\n        Map<Character,Integer> mp = new HashMap<>();\n        int res=0,l=0;\n        for(int r=0;r<s.length();r++) {\n            if(mp.containsKey(s.charAt(r))) l=Math.max(l,mp.get(s.charAt(r))+1);\n            mp.put(s.charAt(r),r);\n            res=Math.max(res,r-l+1);\n        }\n        return res;\n    }\n}" },
      { language: "JavaScript", completeCode: "function lengthOfLongestSubstring(s) {\n    const mp = {}; let res=0,l=0;\n    for(let r=0;r<s.length;r++) {\n        if(mp[s[r]]!==undefined) l=Math.max(l,mp[s[r]]+1);\n        mp[s[r]]=r;\n        res=Math.max(res,r-l+1);\n    }\n    return res;\n}" }
    ]
  },
  {
    title: "Coin Change",
    description: "You are given an integer array coins representing coins of different denominations and an integer amount representing a total amount of money.\nReturn the fewest number of coins that you need to make up that amount. If that amount of money cannot be made up by any combination of the coins, return -1.",
    difficulty: "medium", tags: "dp",
    visibleTestCases: [
      { input: "coins = [1,5,11], amount = 15", output: "3", explanation: "15 = 5 + 5 + 5" },
      { input: "coins = [2], amount = 3", output: "-1", explanation: "Cannot make 3 with only coin of value 2." }
    ],
    hiddenTestCases: [
      { input: "coins = [1], amount = 0", output: "0" },
      { input: "coins = [1,2,5], amount = 11", output: "3" },
      { input: "coins = [186,419,83,408], amount = 6249", output: "20" }
    ],
    startCode: [
      { language: "C++", initialCode: "class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        // Write your code here\n    }\n};" },
      { language: "Java", initialCode: "class Solution {\n    public int coinChange(int[] coins, int amount) {\n        // Write your code here\n    }\n}" },
      { language: "JavaScript", initialCode: "function coinChange(coins, amount) {\n    // Write your code here\n}" }
    ],
    referenceSolution: [
      { language: "C++", completeCode: "class Solution {\npublic:\n    int coinChange(vector<int>& coins, int amount) {\n        vector<int> dp(amount+1, amount+1);\n        dp[0]=0;\n        for(int i=1;i<=amount;i++)\n            for(int c:coins)\n                if(c<=i) dp[i]=min(dp[i],dp[i-c]+1);\n        return dp[amount]>amount?-1:dp[amount];\n    }\n};" },
      { language: "Java", completeCode: "class Solution {\n    public int coinChange(int[] coins, int amount) {\n        int[] dp = new int[amount+1];\n        java.util.Arrays.fill(dp, amount+1);\n        dp[0]=0;\n        for(int i=1;i<=amount;i++)\n            for(int c:coins)\n                if(c<=i) dp[i]=Math.min(dp[i],dp[i-c]+1);\n        return dp[amount]>amount?-1:dp[amount];\n    }\n}" },
      { language: "JavaScript", completeCode: "function coinChange(coins, amount) {\n    const dp = new Array(amount+1).fill(amount+1);\n    dp[0]=0;\n    for(let i=1;i<=amount;i++)\n        for(const c of coins)\n            if(c<=i) dp[i]=Math.min(dp[i],dp[i-c]+1);\n    return dp[amount]>amount?-1:dp[amount];\n}" }
    ]
  },
  {
    title: "Binary Tree Level Order Traversal",
    description: "Given the root of a binary tree, return the level order traversal of its nodes values (i.e., from left to right, level by level).",
    difficulty: "medium", tags: "queue",
    visibleTestCases: [
      { input: "root = [3,9,20,null,null,15,7]", output: "[[3],[9,20],[15,7]]", explanation: "Level by level traversal." },
      { input: "root = [1]", output: "[[1]]", explanation: "Single node." }
    ],
    hiddenTestCases: [
      { input: "root = []", output: "[]" },
      { input: "root = [1,2,3,4,5]", output: "[[1],[2,3],[4,5]]" },
      { input: "root = [1,null,2,null,3]", output: "[[1],[2],[3]]" }
    ],
    startCode: [
      { language: "C++", initialCode: "struct TreeNode { int val; TreeNode *left,*right; TreeNode(int x):val(x),left(nullptr),right(nullptr){} };\nclass Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        // Write your code here\n    }\n};" },
      { language: "Java", initialCode: "class Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        // Write your code here\n    }\n}" },
      { language: "JavaScript", initialCode: "function levelOrder(root) {\n    // Write your code here\n}" }
    ],
    referenceSolution: [
      { language: "C++", completeCode: "class Solution {\npublic:\n    vector<vector<int>> levelOrder(TreeNode* root) {\n        if(!root) return {};\n        vector<vector<int>> res;\n        queue<TreeNode*> q;\n        q.push(root);\n        while(!q.empty()) {\n            int sz=q.size(); vector<int> level;\n            for(int i=0;i<sz;i++) {\n                auto node=q.front(); q.pop();\n                level.push_back(node->val);\n                if(node->left) q.push(node->left);\n                if(node->right) q.push(node->right);\n            }\n            res.push_back(level);\n        }\n        return res;\n    }\n};" },
      { language: "Java", completeCode: "import java.util.*;\nclass Solution {\n    public List<List<Integer>> levelOrder(TreeNode root) {\n        List<List<Integer>> res = new ArrayList<>();\n        if(root==null) return res;\n        Queue<TreeNode> q = new LinkedList<>();\n        q.add(root);\n        while(!q.isEmpty()) {\n            int sz=q.size(); List<Integer> level=new ArrayList<>();\n            for(int i=0;i<sz;i++) {\n                TreeNode node=q.poll();\n                level.add(node.val);\n                if(node.left!=null) q.add(node.left);\n                if(node.right!=null) q.add(node.right);\n            }\n            res.add(level);\n        }\n        return res;\n    }\n}" },
      { language: "JavaScript", completeCode: "function levelOrder(root) {\n    if(!root) return [];\n    const res=[], q=[root];\n    while(q.length) {\n        const sz=q.length, level=[];\n        for(let i=0;i<sz;i++) {\n            const node=q.shift();\n            level.push(node.val);\n            if(node.left) q.push(node.left);\n            if(node.right) q.push(node.right);\n        }\n        res.push(level);\n    }\n    return res;\n}" }
    ]
  },
  {
    title: "Min Stack",
    description: "Design a stack that supports push, pop, top, and retrieving the minimum element in constant time.\nImplement the MinStack class:\n- MinStack() initializes the stack object.\n- void push(int val) pushes the element val onto the stack.\n- void pop() removes the element on the top of the stack.\n- int top() gets the top element of the stack.\n- int getMin() retrieves the minimum element in the stack.",
    difficulty: "medium", tags: "stack",
    visibleTestCases: [
      { input: 'MinStack minStack = new MinStack(); minStack.push(-2); minStack.push(0); minStack.push(-3); minStack.getMin(); minStack.pop(); minStack.top(); minStack.getMin();', output: "-3, 0, -2", explanation: "getMin returns -3, top returns 0, getMin returns -2." },
      { input: "push(1), push(2), getMin(), pop(), getMin()", output: "1, 1", explanation: "Min is always tracked." }
    ],
    hiddenTestCases: [
      { input: "push(0), push(1), push(0), getMin(), pop(), getMin()", output: "0, 0" },
      { input: "push(-2), push(0), push(-1), getMin(), pop(), getMin()", output: "-2, -2" },
      { input: "push(5), push(3), push(7), getMin(), pop(), getMin()", output: "3, 3" }
    ],
    startCode: [
      { language: "C++", initialCode: "class MinStack {\npublic:\n    MinStack() {}\n    void push(int val) {}\n    void pop() {}\n    int top() {}\n    int getMin() {}\n};" },
      { language: "Java", initialCode: "class MinStack {\n    public MinStack() {}\n    public void push(int val) {}\n    public void pop() {}\n    public int top() {}\n    public int getMin() {}\n}" },
      { language: "JavaScript", initialCode: "class MinStack {\n    constructor() {}\n    push(val) {}\n    pop() {}\n    top() {}\n    getMin() {}\n}" }
    ],
    referenceSolution: [
      { language: "C++", completeCode: "class MinStack {\n    stack<int> st, minSt;\npublic:\n    void push(int val) {\n        st.push(val);\n        minSt.push(minSt.empty()?val:min(val,minSt.top()));\n    }\n    void pop() { st.pop(); minSt.pop(); }\n    int top() { return st.top(); }\n    int getMin() { return minSt.top(); }\n};" },
      { language: "Java", completeCode: "import java.util.Stack;\nclass MinStack {\n    Stack<Integer> st=new Stack<>(), minSt=new Stack<>();\n    public void push(int val) {\n        st.push(val);\n        minSt.push(minSt.isEmpty()?val:Math.min(val,minSt.peek()));\n    }\n    public void pop() { st.pop(); minSt.pop(); }\n    public int top() { return st.peek(); }\n    public int getMin() { return minSt.peek(); }\n}" },
      { language: "JavaScript", completeCode: "class MinStack {\n    constructor() { this.st=[]; this.minSt=[]; }\n    push(val) {\n        this.st.push(val);\n        const m=this.minSt.length?Math.min(val,this.minSt[this.minSt.length-1]):val;\n        this.minSt.push(m);\n    }\n    pop() { this.st.pop(); this.minSt.pop(); }\n    top() { return this.st[this.st.length-1]; }\n    getMin() { return this.minSt[this.minSt.length-1]; }\n}" }
    ]
  }
];

mongoose.connect(process.env.DB_CONNECT_STRING).then(async () => {
  const admin = await User.findOne({ role: 'admin' });
  for(const p of problems) {
    const exists = await Problem.findOne({ title: p.title });
    if(exists) { console.log('Skip:', p.title); continue; }
    await Problem.create({ ...p, problemCreator: admin._id });
    console.log('Created:', p.title);
  }
  console.log('Done!');
  process.exit(0);
}).catch(e => { console.error(e.message); process.exit(1); });
