# 第二十九稿 · 路径森林与两倍时限的精确检验定理

[论文 PDF](../../pdf/博弈决策的路径森林与两倍时限的精确检验定理.pdf) · [逐页 Markdown](../../markdown/博弈决策的路径森林与两倍时限的精确检验定理.md) · [离线排版 HTML](博弈决策的路径森林与两倍时限的精确检验定理.html)

对系列的首轮主动权检验，所有路径森林、任意初始归属统一所需的最小阶数为 $2H$。独立起点的每个实际取得回答只要有损失，也能用至多 $2H$ 点检出。下界取 $H+1$ 条分离边，甲空手。

本文是[第二十八稿](../28)的续证。第 5–9 页处理独立极小名单尚缺末轮边的情形。其余分支在第 10–26 页，合并前稿各项构造。允许环时请另见[第二十七稿](../27)。

## 后续研究

[最大度三配对链补充](配对链补充.md) 证明在费用恒为 $(2,3)$ 的链及分离边的指定起点上，$2H\le K_{23}(H)\le2H+5$。这只是次三度森林的一个子类。用 Python 3 运行 `python -B check_chain.py` 可核对前 128 个长度及 86,534 组位置限制。位置检查至多四段，每段长一至十二，含至少一条长段。

## 按原始动作复算

两个程序共用相同的有限时域递推。按状态枚举点名和放行，放行时再枚举等待、交出和请求。独立结算时只改变终点分数。程序没有调用论文用于缩减图的定理。

| 入口 | 复算内容 | 输出 |
|---|---|---|
| [verify.cpp](verify.cpp) | 两点和四点区段的边界旧目标，外接至多五点。十点内的取等名单筛选。四种独立双臂时间。九个带费用的局面，最大十六点 | [7,992 个后继时间项，371 个取等候选，69 个时间层次](verify.txt) |
| [sweep.cpp](sweep.cpp) | 枚举二至十点、无孤点的全部 41 种路径森林。每个有请求的独立起点按可取得的顶点去重，计算每个后继的最小损失名单和阻断全部首问所需的阶数 | [3,690 个起点，16,980 个后继，各六个时限](sweep.txt) |

程序编号从零开始。输出中掩码总数包括空集，计算最小损失名单时排除空集。前四轮的分离边下界图均在枚举内，程序同时断言达到对应界。第五、六轮的最大值仅是十点内的观察。

## 复算方法

在本目录下使用 PowerShell 和支持 C++17 的 GCC，保持断言开启。

```powershell
New-Item -ItemType Directory -Path tmp -Force | Out-Null
foreach ($name in @('verify','sweep')) {
    g++ -std=c++17 -O3 -D_GLIBCXX_ASSERTIONS "$name.cpp" -o "tmp/$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
    $out = & ".\tmp\$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
    if (Compare-Object (Get-Content "$name.txt") $out) { throw "Mismatch $name" }
    $out
}
```

排版可选，使用 Node.js、marked、Playwright、Microsoft Edge、KaTeX 0.16.22 与 Windows 中文字体。将 `NODE_DEPS` 设为含 marked、playwright 的 node_modules 绝对路径，将 `KATEX_HOME` 设为含 dist 和 LICENSE 的 KaTeX 包目录。检查 PDF 另需 Python 3、pypdf、Pillow 和 PATH 中的 Poppler pdftoppm。

```powershell
node typeset.cjs
python -B check_pdf.py
```

排版脚本检查 30 页和 24 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
