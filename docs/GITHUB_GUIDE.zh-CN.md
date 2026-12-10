# 从本地到 GitHub：发布和日常维护

这个项目位于你指定的 `DataSetsGit` 文件夹，GitHub 仓库名称为 **neural-speech-datasets**，账号为 **WangHongbinary**。

## 1. 先理解这两个版本

**只维护一个仓库和一个日常分支 `main`，不必建立两个独立仓库。**

```text
main 分支：后续更新不断向前推进
  初始提交 ─── 新增数据集 ─── 修正链接 ─── 后续更新
      │
      └── paper-2026 标签：永久指向初始提交
```

此外，文件夹 `data/paper-2026/` 也保留一份固定数据，网页切换到“Paper snapshot · 2026”时就读取它；网页默认的“Latest catalog”读取 `data/current/`。这样，无论未来更新多少次，读者都能查看论文版。

- **Commit（提交）**：本地保存一次有说明的版本记录。
- **Push（推送）**：把本地提交上传到 GitHub。
- **Tag（标签）**：给某次提交起一个固定名字，本项目使用 `paper-2026`。
- **Release（发布）**：在 GitHub 上给标签写发布说明，并提供源码 ZIP 下载。
- **GitHub Pages**：把仓库里的 `index.html` 发布为可访问的网页。

这次快照的含义是“论文表 V 的固定资源目录”；它不是原始数据文件的备份，论文 PDF 也不放入仓库。

## 2. 用 VS Code 发布仓库

1. 在 VS Code 中选择 **文件 → 打开文件夹**，打开 `DataSetsGit`。
2. 点击左侧 **源代码管理**（快捷键 `Ctrl+Shift+G`）。
3. 如果显示未提交文件，输入提交说明，例如 `Create publication snapshot and dataset website`，点击 **提交**。项目已由助手提交时可跳过本步。
4. 点击 **发布分支 / Publish Branch**，或按 `Ctrl+Shift+P` 搜索 **Publish to GitHub**。
5. 如提示登录 GitHub，使用你平时的 GitHub 登录方式，确认是 **WangHongbinary**。登录或授权由你本人完成。
6. 仓库名称填写 **neural-speech-datasets**。选择 **Publish to GitHub public repository（公开仓库）**，以便他人访问且使用免费的 GitHub Pages。
7. 首次发布完成后打开仓库，确认 `index.html`、`assets/`、`data/`、`README.md` 都已上传。

如果该名称的远程仓库已经存在且有内容，先停下核对，不要强制推送覆盖。若远程仓库是你刚创建的空仓库，可按 VS Code 的“添加远程仓库”流程连接它。

公开前可以在本地检查待提交列表：应当只有这个资源项目的文件，没有论文 PDF、完整 LaTeX 稿件、下载的数据文件或私人笔记。

## 3. 把论文版标签推送上去

本地若已存在 `paper-2026` 标签，不要再创建一遍。在 VS Code 的终端中运行：

```powershell
git tag --list
git push origin paper-2026
```

如果尚未创建标签，并且当前提交就是首次发布时要固定的版本，再运行：

```powershell
git tag -a paper-2026 -m "Dataset catalog accompanying the 2026 RBME review"
git push origin paper-2026
```

完成后，在 GitHub 仓库页面打开 **Releases → Draft a new release**：

- 标签选择已有的 `paper-2026`。
- 标题填写 `Publication snapshot — 2026 RBME review`。
- 发布说明可以粘贴下文，不必额外上传 ZIP；GitHub 会为该标签自动生成源码归档。

```text
Fixed companion dataset catalog for:
Decoding Speech from Neural Signals: A Methodological Review
IEEE Reviews in Biomedical Engineering (2026)
DOI: 10.1109/RBME.2026.3757445

78 datasets: 52 direct access and 26 upon request.
Table V metadata, ordering, duration calculation flags, and 60 original
dataset resource URLs are preserved. Related-paper DOI links were added
for navigation. Prepared from the final accepted source on 2026-12-10.

The maintained catalog will continue on main. This snapshot/tag will
remain unchanged. Original datasets are hosted by their providers.
```

## 4. 开启 GitHub Pages 网页

进入仓库 **Settings → Pages**，设置：

| 项目 | 选择 |
| --- | --- |
| Source | Deploy from a branch |
| Branch | main |
| Folder | /(root) |

点击 **Save**，等待部署成功。到 Pages 页面查看实际显示的网站链接：

**https://wanghongbinary.github.io/neural-speech-datasets/**

如果刚保存时还不能访问，先到仓库 **Actions** 查看 Pages 部署是否完成，再刷新。

新闻稿建议链接到这个网页，读者可以直接搜索和点击；也可以同时提供 GitHub 仓库地址：

**https://github.com/WangHongbinary/neural-speech-datasets**

固定论文版网页可使用：

**https://wanghongbinary.github.io/neural-speech-datasets/?version=paper-2026**

以上是预期地址，只有仓库发布并启用 Pages 后才会生效。

## 5. 日后怎么更新

只改最新版的数据源，并记录原因：

1. 修改 `data/current/datasets.csv`，不要改 `data/paper-2026/`。
2. 修改 `data/current/info.json` 中的 `updated` 日期。
3. 在 `CHANGELOG.md` 增加记录，写清新增数据集、修改项目及依据链接。
4. 在 VS Code 的终端中运行：

   ```powershell
   python scripts/build.py
   python scripts/build.py --check
   ```

   如果系统不能识别 `python`，可运行项目里的 `scripts/build.ps1`；它会优先寻找 Python，再使用 Codex 已安装的 Python 运行时。无需安装额外 Python 包。

5. 预览网页并核对。可在终端运行：

   ```powershell
   python -m http.server 8000 --bind 127.0.0.1
   ```

   浏览器打开 `http://127.0.0.1:8000/`，结束预览时在终端按 `Ctrl+C`。
6. 在“源代码管理”中检查差异，填写提交说明，**提交 → 同步更改 / 推送**。CSV 和生成的 JSON 都需要提交。
7. GitHub Pages 会随 `main` 的推送重新部署；检查 Actions 的验证和部署结果。

不要直接双击 `index.html` 预览，浏览器通常会阻止它读取本地 JSON。也不要直接编辑生成的 `datasets.json`，因为下次构建会以 CSV 为准覆盖它。

修改 CSV 时，含逗号的一个单元格要用双引号包住，例如 `"EEG, MEG"`。文件需要保存为 UTF-8，特别是 `μECoG` 和带重音的作者姓名。所有字段含义见 [数据字典](DATA_DICTIONARY.md)。

## 6. 哪些东西不要动

- `data/paper-2026/` 和其中的哈希校验记录：固定论文版。
- 已发布的 `paper-2026` 标签：不移动、不删除重建。
- 既有记录的 `id`：即使修改名称或链接，也保留这个稳定编号。

发现论文表格内容需要补充说明时，在 **最新版** 的 `notes` 字段及更新记录中说明，不回写快照。

## 参考文档

- [VS Code 与 GitHub](https://code.visualstudio.com/docs/sourcecontrol/github)
- [创建 GitHub Pages 网站](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)
- [GitHub Releases 和标签](https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases)
