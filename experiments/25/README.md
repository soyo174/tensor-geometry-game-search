# 第二十五稿 · 第五轮与联合检验的局部障碍

[正文 PDF](../../pdf/博弈决策的第五轮与联合检验的局部障碍.pdf)　[原稿](../../markdown/博弈决策的第五轮与联合检验的局部障碍.md)　[离线排印版](博弈决策的第五轮与联合检验的局部障碍.html)　[交互实验](少一个点还能保五分吗.html)

## 少一个点还能保五分吗？

下载[交互页](少一个点还能保五分吗.html)后在本地打开。在第 23 页的主图上，甲起初空手。先看全部 26 点，第四轮可保四分，第五轮可保五分。点掉 U，这一个目标同时出现在两条互斥分支里，两条延拓一起失效。试着换掉其他点，或点「七环」观察第六轮才出现的变化。只改计分资格，图和规则保持原样。

主图外还有一条分离边。首问这条边所损失的时间，只有把 26 个主图点一起计分时才能检出。第 28 页还要排除所有其他首问，才能证明统一阶数 $K(5)=26$。对任意有限简单图和初始归属，$H\ge5$ 时有 $26\le K(H)\le7\cdot 2^{H-3}-2$。

## 哪些地方用到了计算？

第五轮的等号由第 8 至 28 页的结构论证得到。一般时域的上界在第 33、35 页用到两张有限表，各有两种核对方法。第 37 页十二点例子的极小性另用原规则逆推，并非上界的前提。以下文件中的掩码均以最低位表示点 0。

| 要复核的结论 | 程序与范围 | 记录 |
|---|---|---|
| 第 22 至 28 页主图 | [structure.py](structure.py) 从九行分组邻接关系核对全部 138 条游戏边、四个诱导四环、各层可用的回答和两份不交七点目标 | [structure.txt](structure.txt) |
| 第 42 页主图的全体计分名单 | [even.cpp](even.cpp) 计算 $2^{26}=67{,}108{,}864$ 个子集的安全次数和独立数，并检查换手。只在完整图上有四次安全取得，覆盖数为 20 | [even.txt](even.txt) |
| 第 9 至 11、29 页的局部判据与时间平移 | [parity.cpp](parity.cpp) 核对一至六点图的 2,131,018 份名单，以及一至五点主图的 846,650 次平移 | [parity.txt](parity.txt) |
| 第 12 至 18 页 | [local_upper.py](local_upper.py) 检验小图形状和外点邻域。[safe3.cpp](safe3.cpp) 按两支形状枚举无五轮换手的三次极小支持，十三、十四点均无解。十二点的 41 次命中含重复嵌入 | [邻域](local_upper.txt) · [枚举](safe3.txt) |
| 第 33、35 页 | [local_six.py](local_six.py) 用相容图判据，[local.cpp](local.cpp) 对 32,768 张六点图做直接递推。单外点 1,344 项中 11 项失败，双外点 4,096 项中 24 项失败 | [判据](local_six.txt) · [递推](local.txt) |
| 第 37、44 页 | [twelve.cpp](twelve.cpp) 对式（47）的每份名单、每个持有集递推到十二轮。五轮独立保三分的只有全体，第七轮才可少算点 4 或点 9 | [twelve.txt](twelve.txt) |
| 第 41、45 页 | [examples.cpp](examples.cpp) 四环带叶、加计分旧点、七环，依次编号 0、1、2，共 224 份名单 | [摘要](examples.txt) · [数据](examples.csv) |
| 交互实验 | [samples.cpp](samples.cpp) 在主图的诱导子图上逐轮逆推。[check_viewer.cjs](check_viewer.cjs) 核对 1,349 份样本、全图和 26 种单点删除，测试 1080、375、320 像素三种宽度 | [摘要](samples.txt) · [数据](samples.csv) |

**两组不同的图。** [check_k5.py](check_k5.py) 与 [check26.cpp](check26.cpp) 留下了早期构造，另见 [Python 记录](check_k5.txt) 与 [全枚举记录](check26.txt)。早期二十六点图的覆盖数是 18，第五轮也只有全体名单会提升终局保证。正文改用满足四环偶数条件的图，可以直接排除所有名单的独立换手，并用于公共旧点平移。两组十二点图也有不同编号和邻域。复核正文数表请用上表对应程序。

## 运行方式

在本目录执行，使用 Python 3.10 以上标准库、支持 C++17 与 OpenMP 的 GCC。保留 [game.hpp](../23/game.hpp) 的相对位置，不要定义 NDEBUG。两份全枚举各用两张每项一字节的子集表，依次执行。数值计算无网络依赖。

```powershell
New-Item -ItemType Directory -Force tmp | Out-Null
foreach ($name in @('check_k5','local_upper','local_six','structure')) {
    python -B "$name.py" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
$env:OMP_NUM_THREADS='8'
foreach ($name in @('even','local','safe3','parity','twelve','examples','samples','check26')) {
    g++ -std=c++17 -O3 -fopenmp -D_GLIBCXX_ASSERTIONS "$name.cpp" -o "tmp/$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
    & ".\tmp\$name.exe" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
```

排版可选，使用 Node.js、marked、Playwright、Microsoft Edge、KaTeX 0.16.22 与 Windows 中文字体。将 `NODE_DEPS` 设为含 marked、playwright 的 node_modules 绝对路径，将 `KATEX_HOME` 设为含 dist 和 LICENSE 的 KaTeX 包目录。检查 PDF 另需 Python 3、pypdf、Pillow 和 PATH 中的 Poppler pdftoppm。交互实验自身可单独打开，无须这些依赖。

```powershell
node typeset.cjs
python -B check_pdf.py
node check_viewer.cjs
```

排版脚本检查 46 页和 61 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
