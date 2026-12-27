# 第二十八稿 · 森林静态对偶与路径检验的首项常数

[论文 PDF](../../pdf/博弈决策的森林静态对偶与路径检验的首项常数.pdf) · [逐页 Markdown](../../markdown/博弈决策的森林静态对偶与路径检验的首项常数.md) · [离线排版 HTML](博弈决策的森林静态对偶与路径检验的首项常数.html) · [等得起这一分吗](等得起这一分吗.html)

在系列的有限图规则下，对所有正整数时限 $H$ 和任意初始归属，路径森林满足

$$
2H\le K_{\rm path}(H)\le 2H+2.
$$

允许环时，第 27 稿已给出 $H\ge17$ 时恰为 $3H-4$。去掉环改变了首项。两点的剩余差距仍未决定。

## 从共用的一枚旧点开始

把交互页下载到本地，用浏览器打开。第一幅图有两条新边共用一枚计分旧点。两边一起问可净增一分，达到这个独立保证需要三轮。第二幅图加上两枚不计分的旧点，不限时净增仍为一，最早达到的时间变成四轮。可切换点击顶点时修改计分或归属。时间表用逐轮规则求值，证书用两个独立的子集枚举求值。

## 主要论证

- 第 6–11 页给出任意森林独立起点上的静态等式。诱导匹配大小扣掉触及的旧目标数，取最大，等于新目标覆盖大小扣掉覆盖与旧目标上的匹配数，取最小。它们都等于不限时的独立净增。
- 第 12–25 页把路径上的计分名单缩到极小，区分首答能否提前取得。第 26–50 页用旧邻匹配计算时间，先得 $2H+10$。
- 第 51–62 页是进一步的证明，利用内部点对的转向、实际首答的冲突和六点段的两侧费用，得到 $2H+2$。第 64–65 页给出有限核对的口径。

## 可复算的检查

| 程序 | 核查范围 | 结果 |
|---|---|---|
| [static.cpp](static.cpp) | 一至六点的全部带标号树。起点限于目标内的独立集，比较不动点、诱导匹配和覆盖上的独立数 | [615,723 个起点组合](static.txt) |
| [projection.cpp](projection.cpp) | 至多十点、无孤点路径森林。枚举原始动作，另查两臂与外侧旧点的局部扩展 | [181,808 个提前回答，225 个短臂时限检查](projection.txt) |
| [layout.cpp](layout.cpp) | 至多六条付费段的单个关联分量。检查切口、方向、最大指定与翻转。至多四段时再枚举切开后的疏开选向 | [1,492,528 个删点](layout.txt) |
| [ledger.cpp](ledger.cpp) | 至多七段，按五种启用选项和标记枚举。推迟登记策略的分数与同时节省量核对，允许多于实际极小名单的选择 | [33,424,634 组回答](ledger.txt) |
| [clock.cpp](clock.cpp) | 按原始动作与终点条件核对第 51–60 页的六种局部构造，最大十七点 | [26 个局面和 194 项时限，另查八个首答](clock.txt) |
| [check_viewer.cjs](check_viewer.cjs) | 四种屏宽、键盘与点击操作，五幅图各用预设起点检查全部 1,824 份名单，独立与终局分数检查 23,712 项时限 | 运行时输出 |

程序中的树和路径编号从零开始，交互页从一开始。静态核对覆盖所有目标内的独立起点。限时核对保留非目标旧点，因为它们的交出占用时限。表内计数不是互不重叠的棋局总数。

## 复算方法

在本目录下使用 PowerShell 和支持 C++17 的 GCC，保持断言开启。

```powershell
New-Item -ItemType Directory -Path tmp -Force | Out-Null
foreach ($name in @('static','projection','layout','ledger','clock')) {
    g++ -std=c++17 -O3 -D_GLIBCXX_ASSERTIONS "$name.cpp" -o "tmp/$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
    $out = & ".\tmp\$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
    if (Compare-Object (Get-Content "$name.txt") $out) { throw "Mismatch $name" }
    $out
}
```

排版可选，使用 Node.js、marked、Playwright、Microsoft Edge、KaTeX 0.16.22 与 Windows 中文字体。将 `NODE_DEPS` 设为含 marked、playwright 的 node_modules 绝对路径，将 `KATEX_HOME` 设为含 dist 和 LICENSE 的 KaTeX 包目录。检查 PDF 另需 Python 3、pypdf、Pillow 和 PATH 中的 Poppler pdftoppm。交互实验自身可单独打开，无须这些依赖。

```powershell
node typeset.cjs
python -B check_pdf.py
node check_viewer.cjs
```

排版脚本检查 66 页和 77 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
