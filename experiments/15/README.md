# 博弈决策的张量几何 · 第十五稿

[36 页 PDF](../../pdf/博弈决策的历史压缩与策略延拓代价.pdf)　[Markdown 原稿](../../markdown/博弈决策的历史压缩与策略延拓代价.md)　[离线阅读](博弈决策的历史压缩与策略延拓代价.html)

[等值查询与连续记忆附注](followup/等值查询与连续记忆.md)　[附注复核程序](followup/verify.py)　[相等性判定复核](followup/verify_comparison.py)

## 从哪里读起

- 第 3、4 页用早期对照结果和一个两次交付问题提出疑问。
- 第 13 至 18 页接续第十四稿第 59 页的开放问题，定理 3 至 6 对一类持续隐藏参数给出构造。第 16 页推论 1 讨论有确定状态更新的扩展。
- 第 21 至 24 页给出定理 9 的精确容量曲线。编号数和固定长度位数分开计量。
- 第 25 至 30 页给出预算区间与面积恒等式。第 30 页的图比较保留后验与只要求逐情形合格的两种表。
- 第 31 至 36 页给出运行条件、复核、实验设计、结论及来源。

## 版本和证据

系列前稿引用固定在 soyo174/tensor-geometry-game-search 的 97fa974e6badc6bd794b71dde14d7650370629c8。第 3 页依据研究者在对话中提供的 V13 与 V14 汇总。两组测试协议不同，仅用于提出研究问题，未调取原始对局日志，未重做该测评。其余数表为本稿明示数学模型上的计算。没有把有限核验视作同行评审或首创性查证。

## 本地复核

运行 `python verify.py`，建议 Python 3.10 以上版本，无第三方依赖，使用默认断言设置。输出覆盖 [checks.json](checks.json)。脚本按以下方式交叉核算。

| 程序 | 对应正文 | 核验方法 |
|---|---|---|
| general_tensor | 第 8 至 11 页 | 完整后缀列与有限基列恢复结果逐项比较，含有理数消元 |
| check_masses、quotient_check、changing_state | 第 6、12、13 至 17 页 | 枚举后验、支撑收缩和更换参照，比较当前隐状态与初始参数两种更新 |
| grid、direct_2x2 | 第 21 至 24 页 | 枚举全部末表及其子集，最小实例另枚举实际控制器 |
| terminal_solver、planning | 第 25 至 30 页 | 枚举询问与交付，逐预算计算最坏损失，再核验面积恒等式 |

## 重新排版

HTML 已内嵌公式字体和样式，PDF 可直接阅读。重建时保持文件的相对位置，使用 `node typeset.cjs`。运行环境为 Node 24、marked 17、KaTeX 0.16.22、Playwright 1.62、Edge、Noto Serif SC 和微软雅黑。可设置 NODE_DEPS 为 node_modules 所在目录，KATEX_HOME 为含 dist 和 LICENSE 的 KaTeX 包目录。脚本使用临时配置、离线打开本地文件。

运行 `python check_pdf.py` 复核 PDF 页数、中文、页码、锚点与页面缩略图。依赖 pypdf、Pillow 和 Poppler 的 pdftoppm。中间文件在 tmp/pdfs，出版文件在仓库根目录下的 pdf 文件夹。

请在本目录运行上述命令。重排版会读取仓库 markdown 目录下的原稿并更新 pdf 目录中的对应文件。离线 HTML 如在 GitHub 显示源码，可下载后用浏览器打开。
