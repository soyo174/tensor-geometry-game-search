# 第二十六稿 · 终局保证与森林上的最小目标名单

[论文 PDF](../../pdf/博弈决策的终局保证与森林上的最小目标名单.pdf) · [逐页正文](../../markdown/博弈决策的终局保证与森林上的最小目标名单.md) · [离线交互页](再等一轮，十二个目标还要留几个.html) · [完整排版 HTML](博弈决策的终局保证与森林上的最小目标名单.html)

设旧目标全部保留，初始持有集独立，$k$ 是新目标诱导子图的匹配数。森林上保住终局保证所需新点数，给定一个时限和要求同时满足所有时限的**最坏值**相同。$k=0,1,2$ 时为 $0,2,5$，$k\ge 3$ 时为 $5k-3$。第 40–44 页比较同一实例中两个最小值，给出最大度三的树上的线性差距。

## 先看一个截止时间

下载交互页，在本地用浏览器打开。初始有两点计分。第 29 轮取消任一新点的资格，终局保证由五降到四。第 30、31 轮仍保五分的最短名单只需七个、六个新点。最短名单按钮直接展示相应的选择。切换计分从不删除图上的点或边。

## 最短复核路径

在本目录运行 `python -B audit.py`。只需要标准库、[进攻与防守证据](certificate.json)和[正文四十行表](labels.csv)。核验器独自给出图、费用、转移、适用标签及两种防守判据，遍历九个进攻位置、十条停止路线、214 个适用行实例和 1,200 个动作。包含从外部交出中心的十次检验。成功返回只验证引理 1 的有限部分和第 15 页的取得策略。任意长度的附链证明见第 25–37 页。

| 程序 | 复算内容 | 数据与输出 |
|---|---|---|
| [make.py](make.py) | 从给定费用重新构造攻守证据 | [生成记录](make.txt) |
| [audit.py](audit.py) | 逐行检查防守与十条进攻路线，无搜索依赖 | [核验记录](audit.txt) |
| [two.cpp](two.cpp) | 按原规则核对至八点的无标号森林，匹配数二，共 77,395 组 | [计数](two.txt) |
| [reverse.cpp](reverse.cpp) | 三中心全名单和每次删一点，反向求各分数的首达轮数 | [13 行](times.csv) · [记录](reverse.txt) |
| [all.cpp](all.cpp) | 全部 4,096 份名单的首达时间 | [全表](all.csv) · [摘要](all.txt) |
| [gap.py](gap.py) | 在上表各名单的所有子名单内比较两种量词 | [差距](gap.txt) |
| [chain.py](chain.py) | 固定正文防守，枚举长一至四的附链状态 | [费用下界](chain.txt) |
| [direct.cpp](direct.cpp) | 不预设防守，直接试边的两个回答，核对 $k=3,4,5$ 的独立时限 | [删除检测](direct.txt) |
| [choice.cpp](choice.cpp) | 十点树原规则，穷举 128 份名单 | [首达表](choice.csv) · [逐轮](choice.txt) |
| [stars.py](stars.py) | 最大度三的树族，按独立过程核对 $n=1,2,3$ | [最短名单](stars.txt) |
| [verify.py](verify.py) | 核对正文攻守表、两份首达表、网页内嵌数据、第 40 和 45 页 | [比对结果](verify.txt) |
| [check_viewer.cjs](check_viewer.cjs) | 断网下四种屏宽，分别核对 4,096 份名单、49 个时限与按钮 | 运行时输出到终端 |

**编码。** [labels.csv](labels.csv) 的前两列按正文第 14 页的十四点编号，末列按第 20 页区分十种名单。JSON 记录的是有费用且已经付清的点。压缩表第二列只记其中当前不持有的点。[all.csv](all.csv) 第一列是十二个新目标按 c1、c2、c3、t1、t2、t3、L1、R1、w1、L2、R2、w2 从低位到高位排列的掩码。p 表示独立结算，v 表示原规则终局结算。首达时间 −1 表示不可达。[choice.csv](choice.csv) 直接按第 40 页的图上编号编码。

第 46 页的深度限制只用于寻找候选费用。给定第 14 页的费用后，验证过程不需要约束求解器，也不对取得次数作七次截断。

## 运行方式

使用 Python 3.10 以上标准库及支持 C++17 的 GCC。保留 [game.hpp](../23/game.hpp) 的相对路径，执行时保留断言。以下命令在本目录覆盖相应的生成数据及文字记录。

```powershell
New-Item -ItemType Directory -Force tmp | Out-Null
foreach ($name in @('make','audit','chain')) {
    python -B "$name.py" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
foreach ($name in @('two','reverse','all','choice','direct')) {
    g++ -std=c++17 -O3 -D_GLIBCXX_ASSERTIONS "$name.cpp" -o "tmp/$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
    & ".\tmp\$name.exe" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
python -B stars.py 3 | Set-Content -Encoding ascii stars.txt
if ($LASTEXITCODE -ne 0) { throw 'stars' }
foreach ($name in @('gap','verify')) {
    python -B "$name.py" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
```

排版可选，使用 Node.js、marked、Playwright、Microsoft Edge、KaTeX 0.16.22 与 Windows 中文字体。将 `NODE_DEPS` 设为含 marked、playwright 的 node_modules 绝对路径，将 `KATEX_HOME` 设为含 dist 和 LICENSE 的 KaTeX 包目录。检查 PDF 另需 Python 3、pypdf、Pillow 和 PATH 中的 Poppler pdftoppm。交互实验自身可单独打开，无须这些依赖。

```powershell
node typeset.cjs
python -B check_pdf.py
node check_viewer.cjs
```

排版脚本检查 48 页和 59 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
