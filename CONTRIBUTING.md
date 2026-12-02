# 本地构建与调试说明

本文写给维护文档的同事：在 Mac 或 Windows 电脑上，从零装好工具、拉取代码、本地预览、检查、提交。照着顺序做即可。

写作规则见 [README 的客户文档写法](README.md#客户文档写法)，上线流程见 [README 的部署说明](README.md#部署到-mintlify)。

## 1. 先了解分支

| 分支 | 用途 |
| --- | --- |
| `main` | 线上分支。推送后 Mintlify 自动部署到 docs.nexusapi.link，客户马上能看到 |
| `dev` | 开发分支。日常修改都提交到这里，推送不影响线上 |

- 只提交、推送 `dev`。不要推送 `main`，也不要自己把 `dev` 合并进 `main`。
- `dev` 审核通过后，由负责人合并到 `main` 上线。
- 推送 `dev` 不会触发 GitHub 上的自动检查，所以提交前必须在本机跑完第 6 节的检查。

## 2. 需要安装的工具

| 工具 | 版本 | 用途 |
| --- | --- | --- |
| Node.js | 22 或更高的 LTS 版本 | 运行本地预览（Mintlify CLI）和检查脚本，自带 `npm`、`npx` |
| Git | 任意新版本 | 拉取代码、提交、推送 |
| VS Code | 任意新版本 | 编辑 `.mdx` 文件（推荐，非必需） |
| 浏览器 | Chrome、Edge、Safari 均可 | 查看本地预览 |

还需要一个 GitHub 账号，并由负责人把你加为仓库协作者（Collaborator），否则无法推送。

## 3. 安装工具

### macOS

以下命令在 **终端**（启动台 → 其他 → 终端，或 Spotlight 搜索“终端”）里运行。

**1）安装 Git**

```bash
git --version
```

- 显示版本号（如 `git version 2.x`）说明已安装，跳过这一步。
- 弹出“需要安装命令行开发者工具”时，点 **安装**，装完重新运行上面的命令确认。

**2）安装 Node.js**

任选一种：

- **官网安装包（推荐）：** 打开 [nodejs.org](https://nodejs.org)，下载 **LTS** 版本的 macOS 安装包（`.pkg`），双击按提示安装。
- **Homebrew：** 已装 Homebrew 的，运行 `brew install node@22`，再按安装完成后的提示把它加入 PATH。

装完 **关掉终端重新打开**，确认版本：

```bash
node -v
npx -v
```

`node -v` 显示 `v22` 或更高即可。

**3）安装 VS Code（推荐）**

打开 [code.visualstudio.com](https://code.visualstudio.com) 下载 macOS 版，拖进“应用程序”。打开后在扩展里搜索并安装 **MDX**。

### Windows

以下命令在 **PowerShell** 里运行：开始菜单搜索“PowerShell”，打开 **Windows PowerShell**（不需要管理员权限，除非下面特别说明）。

**1）安装 Git**

任选一种：

- **官网安装包（推荐）：** 打开 [git-scm.com/download/win](https://git-scm.com/download/win)，下载 64 位安装包，一路按默认选项安装。
- **winget：** 运行 `winget install --id Git.Git -e`。

**2）安装 Node.js**

任选一种：

- **官网安装包（推荐）：** 打开 [nodejs.org](https://nodejs.org)，下载 **LTS** 版本的 Windows 安装包（`.msi`），一路按默认选项安装。
- **winget：** 运行 `winget install --id OpenJS.NodeJS.LTS -e`。

**3）关掉 PowerShell 重新打开**，确认版本：

```powershell
git --version
node -v
npx -v
```

`node -v` 显示 `v22` 或更高即可。

**4）`npx -v` 报“禁止运行脚本”时**

报错类似 `无法加载文件 ...\npx.ps1，因为在此系统上禁止运行脚本`。运行下面的命令，提示确认时输入 `Y` 回车，然后重新打开 PowerShell：

```powershell
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
```

这只对当前用户生效，不需要管理员权限。

**5）安装 VS Code（推荐）**

打开 [code.visualstudio.com](https://code.visualstudio.com) 下载 Windows 版安装，或运行 `winget install --id Microsoft.VisualStudioCode -e`。打开后在扩展里搜索并安装 **MDX**。

## 4. 第一次获取代码

### 设置 Git 身份（Mac、Windows 都只需做一次）

```bash
git config --global user.name "你的名字"
git config --global user.email "你的 GitHub 邮箱"
```

### 拉取代码并切到 dev

先进入你想存放代码的文件夹，再拉取。路径里尽量不要有中文和空格。

macOS：

```bash
mkdir -p ~/work
cd ~/work
git clone https://github.com/yl0711-coder/nexusapi-docs.git
cd nexusapi-docs
git switch dev
```

Windows PowerShell：

```powershell
mkdir C:\work -Force
cd C:\work
git clone https://github.com/yl0711-coder/nexusapi-docs.git
cd nexusapi-docs
git switch dev
```

运行 `git branch`，看到 `* dev` 说明已在开发分支。

### 第一次推送时的 GitHub 登录

- **Windows：** 第一次 `git push` 时会弹出浏览器窗口，登录 GitHub 并授权即可，之后不用再登录。
- **macOS：** 第一次 `git push` 时终端会要求输入用户名和密码。**密码处要填 GitHub 的 Personal Access Token，不是登录密码**：在 GitHub 网页右上角头像 → Settings → Developer settings → Personal access tokens 创建，勾选 `repo` 权限。也可以安装 GitHub CLI（`brew install gh`）后运行 `gh auth login`，按提示用浏览器登录。

### 用 VS Code 打开项目

VS Code 菜单 **文件 → 打开文件夹**，选择 `nexusapi-docs` 文件夹。之后可以用 VS Code 内置终端（菜单 **终端 → 新建终端**）运行本文的所有命令，Mac 上是 zsh，Windows 上默认是 PowerShell。

## 5. 每次修改的流程

### 第 1 步：同步最新的 dev

每次开始改之前都要做：

```bash
cd nexusapi-docs    # 进入项目文件夹（已在就跳过）
git switch dev
git pull
```

### 第 2 步：启动本地预览

```bash
npx --yes mint@4.2.1141 dev
```

- 第一次运行会下载 Mintlify CLI，需要几分钟，请耐心等待。
- 终端出现本地地址后，浏览器打开 http://localhost:3000 。
- 这个终端窗口要一直开着，关掉窗口或按 `Ctrl+C` 预览就停止。Mac 也是 `Ctrl+C`，不是 `Command+C`。
- 修改 `.mdx` 保存后页面会自动刷新。改了 `docs.json`（导航）后，按 `Ctrl+C` 停止再重新运行上面的命令。
- 提示端口被占用时换一个端口：`npx --yes mint@4.2.1141 dev --port 3001`，再打开 http://localhost:3001 。
- CLI 版本固定为 `4.2.1141`，不要改成 `latest`。

页面地址规则：简体中文在根路径，如 http://localhost:3000/tools/workbuddy ；其他语言加前缀，如 http://localhost:3000/en/tools/workbuddy 、http://localhost:3000/zh-TW/tools/workbuddy 。

### 第 3 步：修改文档

预览保持运行，另开一个终端窗口（或 VS Code 里新建终端）做后面的操作。修改方法见第 7 节。

### 第 4 步：提交前检查

见第 6 节，全部通过才能提交。

### 第 5 步：提交并推送

```bash
git status
git add .
git commit -m "docs: 补充 WorkBuddy Windows 配置截图"
git push
```

- `git status` 先看改了哪些文件，确认没有不该提交的文件。
- 提交说明用中文，开头写 `docs:`，一句话说清改了什么。
- 不要提交：真实 Key、没打码的截图、`link-report.json`、`.DS_Store` 等系统文件。
- 推送后告诉负责人，由负责人审核 `dev` 上的改动。

## 6. 提交前检查

在项目根目录（`nexusapi-docs` 文件夹）运行。Mac 和 Windows 命令相同：

```bash
node scripts/check-docs.mjs
node --test "scripts/*.test.mjs"
```

- 第一条检查格式、导航、7 种语言是否齐全、站内链接。通过时最后一行显示 `Documentation validation passed`。
- 第二条运行全部测试。通过时末尾显示 `# fail 0`。命令里的 **引号必须保留**，否则 Windows 上会找不到文件。

改了链接或新增了页面，再做一次完整链接检查。先按第 5 节启动本地预览，再在另一个终端运行：

```bash
node scripts/check-links.mjs --preview http://localhost:3000 --external --report link-report.json
```

报告文件 `link-report.json` 只给自己看，已经设置为不会被提交。外部网站偶尔会因为网络原因返回 403 或超时，用浏览器手动打开确认即可。

### 检查报错怎么改

报错会写明文件和行号，例如 `tools/workbuddy.mdx:28: ...`，到对应位置按下表修改：

| 报错内容 | 怎么改 |
| --- | --- |
| `add a space between Chinese and Latin text` | 中文和英文、数字之间加空格，如“填 Key”而不是“填Key” |
| `use full-width Chinese punctuation` | 中文句子里用全角标点：，。：；（） |
| `use the locale's punctuation, not Chinese full-width punctuation` | 英、法、俄、越语页面里误用了中文标点，换成半角 |
| `add a space after punctuation-ending bold text` | 以标点结尾的粗体后面要接空格，或把标点移到 `**` 外面 |
| `the first content heading must be h2` | 正文第一个标题改成 `##` |
| `heading level jumps` | 标题不能跳级，`##` 下面用 `###`，不要直接到 `####` |
| `leave one blank line before a heading` | 标题前空一行 |
| `trailing whitespace` | 删除行尾空格 |
| `use spaces instead of tab indentation` | 缩进用空格，不要用 Tab |
| `the page is not included in docs.json navigation` | 新页面没加进 `docs.json`，见第 7 节 |
| `navigation page ... does not exist` | `docs.json` 里写的路径没有对应的 `.mdx` 文件，检查拼写 |
| `internal link ... has no matching .mdx page` | 站内链接写错了，或缺语言前缀 |
| `local image asset ... does not exist` | 图片路径写错，或图片没放进 `images/` |
| `JSON example cannot be parsed` | 页面里的 JSON 示例格式错误，常见是多了逗号 |
| 译文的章节、代码块、截图数量少于中文页 | 译文缺内容，对照中文页补齐 |

测试（第二条命令）失败时，看输出里 `not ok` 那一行的说明和后面的断言信息；看不懂就把完整输出发给负责人。

## 7. 怎么改文档

### 目录

```text
docs.json            导航、语言、站点配置
tools/ guide/ faq/   简体中文页面（默认语言，其他语言以它为准）
billing/ developer/
zh-TW/ en/ fr/       其他 6 种语言，目录结构与中文完全一致
ja/ ru/ vi/
images/              截图和图片
scripts/             检查脚本和测试
```

### 修改已有页面

1. 先改简体中文页面，例如 `tools/workbuddy.mdx`。
2. 再改 6 种语言的同名文件：`zh-TW/tools/workbuddy.mdx`、`en/…`、`fr/…`、`ja/…`、`ru/…`、`vi/…`。
3. 译文的章节、代码块、截图数量不能少于中文页，否则检查会报错。
4. 拿不准怎么翻译时，可以只改中文页，在提交说明里写明“译文待同步”，交给负责人处理。

### 新增页面

1. 在中文目录新建 `.mdx`，开头必须有：

   ```mdx
   ---
   title: "页面标题"
   description: "一句话说明这页解决什么问题。"
   ---
   ```

2. 正文第一个标题用 `##`，不要用 `#`（页面标题来自上面的 `title`）。
3. 在另外 6 种语言目录建同名文件。
4. 在 `docs.json` 里给 7 种语言各加一条导航，其他语言要带前缀，如 `en/tools/xxx`。
5. 站内链接带对应语言前缀：中文页写 `/tools/magpie`，英文页写 `/en/tools/magpie`。

### 写 Mac 和 Windows 不同的步骤

两个系统操作不同时，用 Tabs 分开写，Windows 放在前面：

```mdx
<Tabs>
<Tab title="Windows">
1. 打开 PowerShell……
</Tab>
<Tab title="macOS">
1. 打开终端……
</Tab>
</Tabs>
```

- 写清楚在哪个程序里操作（PowerShell、终端、软件的哪个菜单）。
- 文件路径分别写：Mac 写 `~/.codebuddy/models.json`，Windows 写 `%USERPROFILE%\.codebuddy\models.json`。
- 命令分别给：Windows 用 PowerShell 命令，Mac 用终端命令，不要只给一种。
- 按钮名称照软件界面原样写，Windows 版和 Mac 版不一样时分别写。

### 截图

- 放在 `images/` 下对应目录，用小写英文文件名，区分系统，如 `images/workbuddy/add-model-windows.png`、`images/workbuddy/add-model-macos.png`。
- 先压缩再提交，单张尽量在 300 KB 以内。Windows 可用系统自带“截图工具”，Mac 用 `Shift+Command+4`。
- Key、邮箱、用户名、余额、使用记录全部打码。
- 引用：`![WorkBuddy 添加模型](/images/workbuddy/add-model-windows.png)`。

### 其他常用写法

- 普通用户不必看的技术细节放进 `<Accordion title="详细原因（可跳过）">…</Accordion>`。
- 需要被别的页面链接到的位置，在标题前加锚点：`<span id="switch-back"></span>`，链接写 `/tools/magpie#switch-back`。7 种语言的锚点 id 保持一致。
- 正文里出现 `<`、`{` 时要放进反引号，例如 `` `{"type":"adaptive"}` ``，否则页面会解析失败。

## 8. 实测第三方软件教程

客户端工具页（如 Magpie、CodeBuddy、WorkBuddy）要按真实软件核对。实测时按下面做：

**准备**

- 向负责人要一把 **测试用 Key**（设好额度上限）。不要用客户的 Key，也不要用自己私人的付费账号。
- 每次测试都会消耗少量额度。验证时只发一句简短的话，不要反复长对话。
- 记下软件版本号（一般在软件的“关于”或“设置”里），写在提交说明里，不写进页面。

**怎么测**

1. 在一台没配置过 NexusAPI 的电脑上，完全按页面原文一步步操作，不凭经验跳步。
2. 每一步对照页面：按钮名称、菜单位置、填写项是否一致；按页面填完能否一次成功。
3. 最后到 [使用日志](https://nexusapi.link/usage-logs/common) 确认请求的模型和分组正确。
4. 再按页面的“更换模型或切回原服务”操作一遍，确认能切回去。

**怎么改**

- 页面和实际界面不一致：按实际界面改文字，附打码截图。
- 某一步卡住、页面没写怎么办：在“常见卡点”补一条，写现象和怎么做。
- Windows 和 Mac 操作不同：按第 7 节用 Tabs 分开写。
- 只写结论和操作步骤。测试过程、测试时间、Key、个人账号、报错原文里的请求 ID 都不要写进页面。
- 发现文档写的方法根本走不通（不只是按钮名称不同），先不要改，截图发给负责人确认。

## 9. 常见问题

| 现象 | 处理 |
| --- | --- |
| `node` 或 `git` 提示“不是内部或外部命令”/`command not found` | 没装好，或装完没重开终端。重开终端再试；仍不行就重装 |
| `node -v` 版本低于 22 | 按第 3 节重新安装 LTS 版本，会直接覆盖旧版本；装完重开终端再确认 |
| 预览或检查报 `Cannot find module`、语法错误 | 多半是 Node 版本太低，先确认 `node -v` 是 22 或更高 |
| Windows 运行 `npx` 提示禁止运行脚本 | 见第 3 节 Windows 第 4 步 |
| `npx` 下载很慢或失败 | 检查网络和代理，重试一次；不要改 CLI 版本号 |
| 预览启动后浏览器打不开 | 确认终端没有报错、窗口没关；地址是 `http://localhost:3000`，不是 `https` |
| 新页面打开是 404 | 没加进 `docs.json`，或加了但没重启预览 |
| 改了内容页面没变 | 确认保存的是对应语言的文件；仍不变就 `Ctrl+C` 后重新启动预览 |
| 预览报 MDX 解析错误 | 看报错里的文件和行号，常见是正文里出现裸的 `<` 或 `{`，或组件标签没闭合 |
| 锚点链接不跳转 | 目标页缺 `<span id="…"></span>`，或 id 拼写不一致 |
| `git push` 提示 403 或没有权限 | 还没被加为仓库协作者，或 Mac 上密码处填的不是 Token |
| `git push` 提示 `rejected`、`fetch first` 或 `non-fast-forward` | 别人在你之后推送过 `dev`。先运行 `git pull`，没有冲突就再 `git push` |
| `git pull` 提示冲突 | 不要强推，不要用 `--force`，把冲突文件和提示截图发给负责人 |
| 改乱了想放弃某个文件的修改 | `git restore 文件路径`，例如 `git restore tools/workbuddy.mdx`。会丢掉这个文件未提交的修改，确认后再运行 |
| 不小心切到了 `main` | 运行 `git switch dev` 切回；`main` 上不要提交 |
| VS Code 里中文显示乱码 | 右下角编码选择 **UTF-8**，用“通过编码重新打开” |

## 10. 内容要求（摘要）

完整规则见 README 的“客户文档写法”。最重要的几条：

- 文档是给客户的使用手册：只写怎么做、填什么、做完看到什么。
- 不写测试过程、测试数据、日期、客户信息，也不写“我们没测过”之类的话。
- 【客户端工具】只写安装和配置，以及配置时容易卡住的地方；各种报错的处理放到【故障排查】。
- 按钮名称以软件当前界面为准；和文档不一致时按实际界面改，并附截图。
