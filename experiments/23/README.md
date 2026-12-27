# 第二十三稿 · 末轮公式与一般图的检验上界

[正文 PDF](../../pdf/博弈决策的末轮公式与一般图的检验上界.pdf)　[原稿](../../markdown/博弈决策的末轮公式与一般图的检验上界.md)　[离线排印版](博弈决策的末轮公式与一般图的检验上界.html)　[交互实验](最后一分还能拿到吗.html)

## 一分的差别

把[交互页](最后一分还能拿到吗.html)下载到本地，用浏览器打开。六点树上，甲最初持有 $g$。请把 $z$ 的计分资格取消，再选回来。两种情况下，三轮内都能在无冲突时稳住两分。只有保留 $z$，第四轮才有办法在每条应答上都争到第三分。改目标时，实物点、实物边、初始归属始终不变。

| 示例 | 可以动手检查的结论 | 正文 |
|---|---|---:|
| 六点树 | 原先只邻接旧点的叶子，到末轮才有用 | 18 |
| 四点路径 | 保留中边后，仅补一端仍会少一分 | 21 |
| 三叶星 | 两种合格覆盖的最小大小为 2 与 3，代入公式给同一个终局值 | 13 |
| 四环加叶 | 两个旧点的度数都是 2，合起来仍只有两个邻点。只按度数判断会把 3 分算成 2 分 | 13 |

若初始持有集 $A$ 独立，记 $p_t$ 为至多 $t$ 轮内能在独立局面保证的目标分数。给定覆盖 $J$，对每个非空的遗漏旧目标子集 $D$，要求目标图内 $|N_S(D)|>|D|$。在所有通过检验的覆盖、独立覆盖中，分别以 $M,M_{\rm i}$ 表示最小大小。对每个 $h\ge1$，

$$
v_h(A,S)=\min(p_{h-1}+1,M)=\min(p_{h-1}+1,M_{\rm i}).
$$

独立覆盖数可用一次匹配、交错可达与二染色计算。这只解决最后一轮的结算。独立阶段仍需适应对手的回答。对任意初始归属，一般图的严格主动权检验满足 $K(H)\le2^H-2$（$H\ge3$），前四个值依次为 2、4、6、14。

## 每个程序检查了什么

| 程序 | 检查 | 原始输出 |
|---|---|---|
| [terminal.cpp](terminal.cpp) | 全部一至六点带标号图、七至十点无标号树和另选六个十点图。共 34,060 个输入，对全部独立起点及目标的 556,576,960 项正时域值逐项核对 | [terminal.csv](terminal.csv) |
| [transfer.cpp](transfer.cpp) | 1,192 个图输入。独立分数序列相同的 32,765,355 项真删减中，3,155,634 项需要补两个点。另对 $|X|\le2$ 的起点族比较 4,097,542,268 项，含零轮 | [transfer.csv](transfer.csv) |
| [covers.cpp](covers.cpp) | 用另一套原规则递推检查独立阶段及末轮公式。逐一检查 670,990 份极大选择代入式 (26) 的结果 | [covers.txt](covers.txt) |
| [reductions.cpp](reductions.cpp) | 按式 (32) 的逐时域条件统一补点，另测式 (35) 的全部匹配留点名单及安全次数与覆盖数的等号 | [reductions.txt](reductions.txt) |
| [examples.cpp](examples.cpp) | 四图、全部目标、1 至 8 轮的 1,024 组值。还检查第 27 页反例，按式 (58)–(59) 单独计算三树上全部 $2^{21}$ 组中心目标 | [examples.csv](examples.csv) |
| [check_viewer.cjs](check_viewer.cjs) | 以 1080 和 375 像素两种视口离线打开交互页，分别对照 1,024 组结果，检查改点、轮数、还原、键盘和页面宽度 | 截图只写入本地临时目录 |

[game.hpp](game.hpp) 提供图、原规则逆推、独立阶段和树同构编码。前两组的带标号图、树和另选图分别取 8、10、12 轮。后两套独立检查的抽样范围见正文第 41 页和代码。各组包含重复输入。表中数字按各自的循环口径计数，不能相加当作独立样本。

- 第一组若直接采用普通覆盖数，出现 285,230,154 项误差。若改成只检查遗漏的单个旧点，仍有 251,224 项误差。两种正确的合格覆盖上限全部通过。
- 第二组若给每个可能额外持有的点只分配一个位置，出现 538,620 项等差失败。第 27 页的小例输出应为 `A=3/2 A+x=3/3`。使用两份位置时同一份名单通过全部比较。
- 另一套程序对式 (32) 逐时域统计 20,350,529 项，再按图、起点、目标与初步名单合并。3,759,837 组至少有一个适用时域，其中 1,885,468 组必须增加目标，442,449 组须补齐两点。同一份补点名单适用于该组全部满足前提的时域。
- 三树的 2,097,152 个中心目标中，有 382 组满足 $f(T)\ge4$。最小的三组各有十四点。固定辅助边的实得端点后，另一端任意入选，故一共 764 组损失。这一步使用正文公式。第十九稿另有[按原规则归并对称状态的检查](../19/)。

## 复算

以下命令在本目录执行。使用支持 OpenMP 的 GNU C++17，保留断言。命令会更新同名结果文件。

```powershell
New-Item -ItemType Directory -Force tmp | Out-Null
$env:OMP_NUM_THREADS='8'
foreach ($name in @('terminal','transfer','covers','reductions','examples')) {
    g++ -std=c++17 -O3 -fopenmp "$name.cpp" -o "tmp/$name.exe"
    if ($LASTEXITCODE -ne 0) { throw $name }
}
.\tmp\terminal.exe
.\tmp\transfer.exe
.\tmp\covers.exe | Set-Content -Encoding ascii covers.txt
.\tmp\reductions.exe | Set-Content -Encoding ascii reductions.txt
.\tmp\examples.exe
```

排版可选，使用 Node.js、marked、Playwright、Microsoft Edge、KaTeX 0.16.22 与 Windows 中文字体。将 `NODE_DEPS` 设为含 marked、playwright 的 node_modules 绝对路径，将 `KATEX_HOME` 设为含 dist 和 LICENSE 的 KaTeX 包目录。检查 PDF 另需 Python 3、pypdf、Pillow 和 PATH 中的 Poppler pdftoppm。交互实验自身可单独打开，无须这些依赖。

```powershell
node typeset.cjs
python -B check_pdf.py
node check_viewer.cjs
```

排版脚本检查 44 页和 62 条编号公式。有限核对可以发现反例与实现偏差，一般结论依赖正文证明。本稿尚未经过外部同行评议或证明助手形式化验证。
