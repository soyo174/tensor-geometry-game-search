# 第二十四稿 · 目标压缩与森林上的精确匹配界

[正文 PDF](../../pdf/博弈决策的目标压缩与森林上的精确匹配界.pdf)　[原稿](../../markdown/博弈决策的目标压缩与森林上的精确匹配界.md)　[离线排印版](博弈决策的目标压缩与森林上的精确匹配界.html)　[交互实验](多等一轮能省几个目标.html)

## 多给一轮，能少查几个点？

下载[交互页](多等一轮能省几个目标.html)后在本地打开。初始示例有三个中心。完整的十二个新目标，十六轮可以保证在无冲突时得到五分。点“同一处删三点”，需要十七轮。再点“分两处各删一点”，虽然多保留了一个计分点，却要十八轮。点棕色的旧目标，还能看到延长期限也无法补救的情形。

对正文第 27 页那族树，若保留所有中心、各中心的 $t_i$ 以及旧目标 $u_e$，则最早独立达标时间恰为 $5k+1-\varepsilon+d$，其中 $d$ 是至少缺少一个臂或备用叶的连接数。三中心的表格来自原规则逆推，其余尺寸由定理 4 计算。

**一般结论。** 在初始持有集独立的森林上，设新目标图的最大匹配有 $k\ge1$ 条边。只调整计分资格，保留全部旧目标，同时保住所有时限的独立保证与原规则终局保证，最坏恰好需要 $5k-3$ 个新目标。若只保终局保证，本文给出 $5k-6$ 到 $5k-3$ 的界。这里从指定名单中删减，另选整份检验目标属于不同问题。

## 计算一份名单的全部达标时间

```powershell
python -B solve.py tree18.json
python -B check_solver.py
```

[solve.py](solve.py) 只用 Python 3.10 以上版本的标准库。用[十八点输入](tree18.json)可以复现第 38 至 40 页。输入有顶点数 n、无向简单边表 edges、独立的初始持有集 A、计分集 S。点号从 0 开始。可另给 C，须覆盖所有新目标间的边且不含新目标图的孤立点。未指定时，二分图取最小覆盖，其他图取一组极大匹配的全部端点。

- 输出 new 和 old 是最后保留的计分点。shift 是删去旧目标产生的平移，输出的分数已经加回它。k 记录选用的覆盖大小。
- p 和 v 依次列出从零轮开始每次跳变的轮数和保证分。删去 S 中的 9，独立达到第三分与终局达到第四分的时间各推迟一轮。图上的点和边不变。
- states 和 actions 统计可达状态数与逐状态计的请求数。算法对保留的新目标数仍为指数复杂度。[check_solver.py](check_solver.py) 逐时域核对 13,080 个输入，另构造 16 与 140,016 点两棵树。后两者压缩后均为 135 个状态、393 个请求。详见[结果](solver_checks.json)。

## 逐项复算

| 程序 | 比较范围 | 记录 |
|---|---|---|
| [audit.cpp](audit.cpp) | 34,060 个图输入，枚举独立起点、目标与按包含极小的覆盖，比较 1,050,663,646 项原规则终局值。另故意去掉专供末轮的点，产生 126,569,338 项差异 | [audit.csv](audit.csv) |
| [minimal.cpp](minimal.cpp) | 二至六点带标号图和二至十点无标号树，统计零至十轮中每个新目标都不可单删的名单 | [minimal.txt](minimal.txt) |
| [policies.cpp](policies.cpp) | 二至十一点无标号树的 111,231,354 组相关输入。限制新目标一经取得就不能交回且只问新边，588 组出现差异 | [policies.txt](policies.txt) |
| [branches.cpp](branches.cpp) | 九点树、十八点树和五点含圈图，检查首问与重新取得旧目标的作用 | [branches.txt](branches.txt) |
| [sharp2.cpp](sharp2.cpp) | 十六点树的 65,536 个持有集，核对九轮独立保证及逐点删除 | [sharp2.txt](sharp2.txt) |
| [sharp3.cpp](sharp3.cpp) | 三中心树，只合并同一组不计分私叶的置换。分别检查完整及逐一取消新目标计分的时间表 | [0](sharp3-0.txt)　[1](sharp3-1.txt)　[2](sharp3-2.txt) |
| [subsets3.cpp](subsets3.cpp) | 同一构造中，两处连接上的六个可选点任意删减。三批共 192 项首达时间 | [0](subsets3-0.csv)　[1](subsets3-1.csv)　[2](subsets3-2.csv) |
| [check_viewer.cjs](check_viewer.cjs) | 1080 与 375 像素视口各核对 192 项，检查按键、轮数、点选、还原与页面宽度 | 截图只写入本地临时目录 |

两组三中心数据的编号 0、1、2 对应少接的私叶数。六位掩码从低位起依次为第一处的左臂、右臂、备用叶和第二处的三点，1 表示不计分。程序的输入范围互有重叠。标准错误中故意删点的反例用于确认检查能够发现错误。

在本目录执行以下命令。部分程序引用[第二十三稿的公共头文件](../23/game.hpp)。使用支持 OpenMP 的 GNU C++17，保留断言。命令会更新同名输出。

```powershell
New-Item -ItemType Directory -Force tmp | Out-Null
$env:OMP_NUM_THREADS='8'
foreach ($name in @('audit','minimal','policies','branches','sharp2','sharp3','subsets3')) {
    g++ -std=c++17 -O3 -fopenmp -D_GLIBCXX_ASSERTIONS "$name.cpp" -o "tmp/$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
.\tmp\audit.exe
foreach ($name in @('minimal','policies','branches','sharp2')) {
    & ".\tmp\$name.exe" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
foreach ($i in 0,1,2) {
    .\tmp\sharp3.exe $i p | Set-Content -Encoding ascii "sharp3-$i.txt"
    if ($LASTEXITCODE -ne 0) { throw 'sharp3' }
    .\tmp\subsets3.exe $i | Set-Content -Encoding ascii "subsets3-$i.csv"
    if ($LASTEXITCODE -ne 0) { throw 'subsets3' }
}
```

排版可选，使用 Node.js、marked、Playwright、Microsoft Edge、KaTeX 0.16.22 与 Windows 中文字体。将 `NODE_DEPS` 设为含 marked、playwright 的 node_modules 绝对路径，将 `KATEX_HOME` 设为含 dist 和 LICENSE 的 KaTeX 包目录。检查 PDF 另需 Python 3、pypdf、Pillow 和 PATH 中的 Poppler pdftoppm。交互实验自身可单独打开，无须这些依赖。

```powershell
node typeset.cjs
python -B check_pdf.py
node check_viewer.cjs
```

排版脚本检查 46 页和 62 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
