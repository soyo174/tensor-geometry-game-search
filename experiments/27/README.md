# 第二十七稿 · 路径与环及最大度二的精确检验阶数

[论文 PDF](../../pdf/博弈决策的路径与环及最大度二的精确检验阶数.pdf) · [逐页 Markdown](../../markdown/博弈决策的路径与环及最大度二的精确检验阶数.md) · [完整排版 HTML](博弈决策的路径与环及最大度二的精确检验阶数.html) · [离线交互页](少一个点，损失就消失了吗.html)

甲、乙在同一个截止时间上比较首轮前后的终局保证。首选策略必须面对全部计分名单。最大度至多二的有限简单图允许任意初始归属，从第十七轮起，统一充分且必要的阶数为 $3H-4$。第 7 页的环构造对全部 $H\ge4$ 给出下界。第 15 页的短路径定理说明，对末轮前已经按包含关系缩到极小的名单，若还需要另补最后一分，相关部分只会有二、三、五点的路径。

## 先试一局

下载交互页在本机打开。初始是五轮、十一点环，另有一条不计分的分离边。先问分离边，保证从五降到四。取消环上任何一个点的计分资格，问前问后就都只能保四分。可以改变时限、改变分离边的两端是否计分，或切换收到哪一端。环较长时可按编号切换计分。第 4 至 17 轮的交互都演示同一族下界图。

## 可复算的检查

| 程序 | 工作内容 | 产物 |
|---|---|---|
| [raw.cpp](raw.cpp) | 按原动作同时逆推独立保证与终局保证，逐项检验删除规则、极小名单、局部奇数费用及环构造 | [检查记录](raw.txt) · [9,216 份环上名单](ring.csv) |
| [arithmetic.py](arithmetic.py) | 79,596 组路径删点，式 (53)、(59)、(69) 的临界参数 | [计数表](arithmetic.txt) |
| [cycle.py](cycle.py) | 按转动与翻转合并状态，逐层迭代独立取得的最小时间 | [四至二十八点的加一型环](cycle.txt) |
| [center.cpp](center.cpp) | 以式 (67) 为停止条件，在含首次回答的部分枚举请求，应答后计入清除轮数 | [局部递推](center.txt) |
| [check_viewer.cjs](check_viewer.cjs) | 四个屏宽各比对全部 9,216 份问前及两种问后分数，检查顶点点击、编号选择和键盘 | 运行时输出 |

**原规则。** raw.cpp 的主检查取单条路径或环及其两两不交并，每个分量至少两点，图至多十点，按同构类型合并。正长度为路径，负长度为环。枚举全部初始独立持有集与全部计分名单，共 2,955,636 组，每组比较第零至六轮。极小名单检查取其中无新目标孤点且独立净增为正的情形，固定独立时限一至五，试删每枚新目标。另有 216 组外部区间检查、三种局部构造、加分环和下界图的独立核对。ring.csv 第二列从低位至高位为顺时针的环点和 a、b，全表直接来自完整动作逆推。

**局部时限。** center.cpp 中 p、q 表示第 44 页的两轮与四轮区间数，need 为所需总净增，ext 为仍可用的外部份数。N 是新目标，O 是可标记的初始持有点，下划线是初持但不计分的点。只保留满足式 (68)、(69) 的形状和参数，允许部分非极小输入。full 表示在内部有策略达到式 (67) 的组数。need-last 包含外部为空或仍需最贵一份者。bad 还要求删除任一内部新目标后均失败。正文的第十八轮有 22 组，其中 11 组通过 full，全部能省掉外部最后一份。小于十七轮的记录只检验无 A、B、C 时的这个局部步骤。

**环的时间。** cycle.txt 列出空手保证 k+1 分的最早时间，以及哪些 k+1 点局面可在不限时域时再多保证一分的计数。100000 表示不可达。独立取得每次至少花一轮，在环内请求时至多清除一枚在手点，所以按持有点数分层，从高到低作最小时间迭代即可。主结论只用从空手开始的时间，证明在正文第 14 页。

## 运行

在本目录使用 Python 3.10 以上的标准库和 GCC 的 C++17 模式。保留断言。以下命令会重建数据文件和输出记录。

```powershell
New-Item -ItemType Directory -Force tmp | Out-Null
foreach ($name in @('arithmetic','cycle')) {
    python -B "$name.py" | Set-Content -Encoding ascii "$name.txt"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
foreach ($name in @('raw','center')) {
    g++ -std=c++17 -O3 -D_GLIBCXX_ASSERTIONS "$name.cpp" -o "tmp/$name.exe"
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

排版脚本检查 50 页和 71 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
