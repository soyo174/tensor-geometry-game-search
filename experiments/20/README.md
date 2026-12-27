# 第二十稿的实验与复核

[论文 PDF，39 页](../../pdf/博弈决策的森林检验与有界树宽的超线性下界.pdf) · [Markdown 原稿](../../markdown/博弈决策的森林检验与有界树宽的超线性下界.md) · [离线阅读版](博弈决策的森林检验与有界树宽的超线性下界.html) · [森林与树宽三实验](森林与树宽三实验.html)

两个 HTML 文件可下载到同一目录后直接打开。实验页可以调节层数和余数，切换乙在根对的回答，并比较少一轮的影响。它按论文公式展示分界。第 14–16 页的森林例子另用一组参数。

## 复算范围

| 程序 | 覆盖范围 | 输出 |
|---|---|---|
| [forests.py](forests.py) 与 [verify.cpp](verify.cpp) | 1 至 11 点的非同构森林，枚举每张图的全部持有集与全部目标，按原始极大极小式 (3) 逆推 1 至 5 轮 | [forests.csv](forests.csv) |
| [verify_local.py](verify_local.py) | 294 张小图，160,740 次定向上界比较，32,800 次独立边投影比较。另在第 14 页构造上检查 3 至 12 层的无环性、路径费用与旧点分配 | [local.json](local.json) |
| [verify_gates.py](verify_gates.py) | 两层构造两组相邻时域的目标类型，2 至 8 层的显式树分解，2 至 120 层共 7,259 组整数参数 | [gates.json](gates.json) |

**森林。** 共 1,347 张代表图。每个时域有 1,895,234 份初始归属、3,368,726,244 个保证值。逐项断言空起点公式 (8)，并对每个独立起点逐项检查三轮公式 (30)。覆盖数和诱导匹配数由另一套递推单独计算。五个时域的最大有限分界依次为 2、4、6、8、10。任意初始归属下的四轮及以上仍缺一般森林的证明。

**树宽三。** 取两层、普通端基础费用 32。每个余数分别核对 6,075 类完整性和旧目标标记。64 与 65 轮、65 与 66 轮各有 89 类的保证增加。程序分别算乙的定向防守上界与甲可执行的策略下界。余数为零时，有两类要再限制首选才能得到相合的上界，见第 37 页。大层数的分界由证明和整数计算得到，没有穷举这些图的全部策略。

## 在本目录复算

使用 Python 3.10 以上版本的标准库及支持 C++17 的编译器。以下命令按 PowerShell 写出。保留 Python 断言。生成器先创建 `tmp/forests.in`。

```powershell
python forests.py
g++ -std=c++17 -O3 -fopenmp verify.cpp -o tmp/verify.exe
$env:OMP_NUM_THREADS = '12'
.\tmp\verify.exe
python verify_local.py
python verify_gates.py
```

线程数可调。去掉 `-fopenmp` 可以串行复算。程序会重写本目录的 CSV 与 JSON。若使用 Git，可执行 `git diff -- forests.csv local.json gates.json` 比对。

## 森林表的字段

- `n=0` 行是所有点数的合计。其余行按点数与时域 `h` 分组。`graphs` 是代表图数，`starts` 是初始归属数，`entries` 为保证表项数。
- `internal` 与 `independent` 分别统计甲有内部边、甲持有独立集的归属数。`successors` 按起点和实际转移点去重。
- `plus, minus, neutral` 分别统计全阶下甲有、乙有、双方均无严格主动权的起点数。
- `max_finite_threshold` 先取一条边两种应手中的最早反向差，再在首选边中取最晚时刻，最后对有有限分界的起点取最大值。`empty_threshold` 只取空起点。`max_finite_opposite` 按单个实际后继取最晚的首次反向差。无正的有限分界记为 0。

## 排版与页面检查

阅读已生成的文件无需安装依赖。若重新排版，使用 Node.js、Edge、Playwright、marked 和 KaTeX 0.16.22。环境变量 `NODE_DEPS` 指向含 `playwright` 和 `marked` 的 node_modules 目录，`KATEX_HOME` 指向含 `dist` 和 `LICENSE` 的 KaTeX 包目录。检查 PDF 另需 Python 的 pypdf、Pillow 和能在 PATH 中找到的 Poppler 工具 pdftoppm。

```powershell
node typeset.cjs --check
node typeset.cjs
python check_pdf.py
node check_explorer.cjs
```

[排版程序](typeset.cjs)和[样式表](typeset.css)把 Markdown 转为内嵌公式字体的 HTML，再以无界面 Edge 打印。布局数据保存在 `tmp/pdfs/layout.json`。[PDF 检查](check_pdf.py)验证 39 页页码、正文和内部跳转，生成逐页图片与七张缩略图表。[交互检查](check_explorer.cjs)在 1,000 和 375 像素宽度下离线测试滑块、首选分界和末轮选择。

本稿尚未经独立同行评议或证明助手核验。有限计算的范围见上表。论文结论针对按目标大小截断的主动权判定，不给出所有算法的运行时间下界。
