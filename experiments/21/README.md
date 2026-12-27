# 第二十一稿的实验与复核

[论文 PDF，48 页](../../pdf/博弈决策的森林反例与联合检验的树宽阈值.pdf) · [Markdown 原稿](../../markdown/博弈决策的森林反例与联合检验的树宽阈值.md) · [离线阅读版](博弈决策的森林反例与联合检验的树宽阈值.html) · [森林中的 65 个空隙](森林中的65个空隙.html)

**第 42 页勘误。** 引理 15 的差值不变只针对原图中已有的首步。若甲主动交出新分量的点 $u$，单点目标 $\{u\}$ 的差值为 $-1$，删掉该点会改变差值。这种新增首步不能给甲严格主动权。程序 [padding.py](padding.py) 按原始规则复核两种情况，输出见 [padding.json](padding.json)。第 23、29、36 页也补明了省略范围、当前持有与走后保证的下界。

两个 HTML 文件下载到同一目录后可直接打开。在实验页点“回放最慢路径”，再切换“先点独立边，剩 85 轮”，可以看到第七次取得正好用完本来留给末轮的时间。下半页展示的是论文证明得到的阶数分界。

## 主要结论与验证范围

- 第 12–19 页证明任意初始归属下的森林四轮恰需八阶。对更多轮数，不能普遍沿用两倍时域的公式。
- 第 26–37 页给出 3,200 点森林。在这个起点，原时域为 86 轮，查到第 190 阶仍判甲有严格主动权，第 191 阶起双方均无。191 是该起点的精确分界，也是 86 轮森林统一阶数的下界。
- 第 38–42 页给出每个 $H\ge56$ 的构造，下界为 $3\cdot2^{\lfloor\sqrt{(H-2)/6}\rfloor-1}+1$。这也适用于树宽恰为二或三的图。86 轮专例采用单独优化的参数。
- 第 43–44 页是另一片森林的对照，展示限制目标时的错误推断。它不用于主定理。

| 程序 | 做了什么 | 原始记录 |
|---|---|---|
| [forest21.cpp](forest21.cpp) | 1 至 11 点的 1,347 张非同构森林，全部初始归属及目标，按原始放行、点名、交出和等待规则逆推至六轮。独立检查四轮公式 | [forest21.csv](forest21.csv) |
| [projection.py](projection.py) | 184 份小图输入、13,076 组目标。逐项比较原始逆推、独立起点递推和分量删减，0 至 6 轮共 91,532 项 | [projection.json](projection.json) |
| [chains.py](chains.py) | 四对及八对路径，枚举删减后的目标类型。允许再次取得旧点和中心。比较 $H-1$ 与 $H$ 的独立状态递推，不使用预设的空隙防守或二分策略 | [chains.json](chains.json) |
| [checks.py](checks.py) | 展开实际 3,200 点图并核对 65 个空隙，检查子集计分、候选区间划分和 999,945 组调节参数 | [checks.json](checks.json) · [全部应手](traces86.json) |
| [check_explorer.cjs](check_explorer.cjs) | 离线比较每个空隙的每次取得、用时和得分，并检查窄屏排版、回退、重置、时域和检验阶数 | 运行时输出 |

**证据范围。** 路径程序中的备用末轮边开关包含一些额外放宽的情形。表中的检查项按状态类型统计。完整 3,200 点图只对给定策略逐步核对，没有枚举所有目标。低于 191 阶不可能发生损失依赖论文第 23–34 页的证明。一般定理尚未经独立审稿或证明助手核验。

## 复算顺序

在本目录运行。数学部分只需 Python 3.10 或以上的标准库及 C++17 编译器。以下使用 PowerShell，保留 Python 断言。

```powershell
New-Item -ItemType Directory -Path tmp -Force | Out-Null
python ../20/forests.py
g++ -std=c++17 -O3 -fopenmp forest21.cpp -o tmp/forest21.exe
$env:OMP_NUM_THREADS = '12'
.\tmp\forest21.exe
python projection.py
python padding.py
python chains.py
python checks.py
```

`padding.py` 枚举 1 至 3 点的 11 张带标号原图，分别附上完全二分图的三种宽度，对 1 至 4 轮逐目标检查 569,184 份原图后继差值。另检查 1,776 个新增自愿交出后继的单点反例。

[上一稿的生成器](../20/forests.py)把森林写到 `../20/tmp/forests.in`。去掉 `-fopenmp` 也可串行复算。程序会更新本目录 CSV 和 JSON。在 Git 仓库中用 `git diff -- forest21.csv chains.json checks.json projection.json traces86.json` 检查变化。

**森林表。** `n=0` 为按时域合计。每个时域含 1,895,234 个初始归属，3,368,726,244 个保证值。`plus,minus,neutral` 依次是甲有、乙有、双方均无严格主动权的起点数。`max_finite_threshold` 对每条首选边的两个回答取最早的反向差，再对候选取最晚者，最后只统计有有限分界的起点。`empty_threshold` 是空起点统计，无正的有限分界时为零。`max_finite_opposite` 只比较单个实际后继。

**空隙记录。** `moves` 每项依次为收到的端点、累计用时、独立时刻的目标得分。左端记 L，右端记 R，前缀 U 表示第一条路径。`last_pair` 是可留给末轮的一条边。最慢路径唯一，对应编号 63。最右侧空隙 64 的最后回答不同。

## 排版和交互检查

使用 Node.js、Edge、Playwright、marked 及 KaTeX 0.16.22。将 `NODE_DEPS` 指向包含 Playwright 和 marked 的 node_modules 目录，`KATEX_HOME` 指向有 dist 和 LICENSE 的 KaTeX 包目录。PDF 复核另需 Python 的 pypdf、Pillow 以及 PATH 中的 Poppler 工具 pdftoppm。阅读已生成文件不需要这些依赖。

```powershell
node typeset.cjs --check
node typeset.cjs
python check_pdf.py
node check_explorer.cjs
```

[排版程序](typeset.cjs)与[样式](typeset.css)将 Markdown 排成包含公式字体和矢量图的 HTML，再以无界面 Edge 印成 PDF。[页面检查](check_pdf.py)核对 48 页的页码、正文和内部链接，生成八张缩略图表。检查中间文件位于 `tmp/`。
