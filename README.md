# modern-java-skills

Agent skills and atomic guides to keep AI coding agents aligned with modern Java and Spring best practices.

## Java Guidance · 零依赖、版本自适应的通用 Java 工程规范助手

面向现代 AI Coding Agent 的高信噪比 Java 工程规范 Skill 与 Antigravity Plugin，覆盖 **JDK 8 至 JDK 21+**，采用 **知识级渐进式披露（Progressive Disclosure）**，不依赖 Node、Python 或任何外部运行时，且与具体业务框架（Spring/Jackson 等）解耦。

---

## 使用方式

只有 `skills/java-guidance/SKILL.md` 声明 Skill。入口按当前决策直接链接到领域指南，常规改动可以不读指南。宿主需能读取相对路径文件。

例如，排查请求超时后仍然写入的原因，先读并发设计指南中的任务生命周期部分。若还涉及数据库提交，再读 JDBC 指南。

英文 Markdown 为正式规则，同目录 `*_CN.skill` 供人工对照。[代码风格与约束](./skills/java-guidance/references/code-style-and-constraints.md)、[测试](./skills/java-guidance/references/testing.md)、[并发设计](./skills/java-guidance/references/concurrency.md)、[JDBC 与数据库](./skills/java-guidance/references/database.md)和 [JVM 与性能优化](./skills/java-guidance/references/jvm-and-performance.md)按决策主题组织短提示。维护时同步双语入口、指南与行为用例。

## 仓库维护测试

新增或修改指南时参考[编写模板](./GUIDE_TEMPLATE.md)。测试自动对照双语章节数和每节条目数，翻译语义需人工复核。

仅运行维护测试需要 Node.js 18+。测试检查结构、链接和用例定义，未调用模型。

```bash
node --test tests/*.test.mjs
```

---

## 安装

### npm 一键安装

需要 Node.js 18+。交互式选择 Agent：

```bash
npx @hfzhu2026/java-guidance@latest install
```

也可以直接指定 Agent 和安装范围：

```bash
npx @hfzhu2026/java-guidance@latest install --agent codex --scope project
```

首版支持 `dsh`、`claude`、`antigravity`、`codex` 和 `pi`。`--scope project` 安装到当前项目，`--scope user` 安装到当前用户目录。可用 `--path /absolute/path` 指定 Skill 的完整目标目录。目标已存在时默认停止；传入 `--force` 会覆盖包内同名文件，并保留目标目录中的其他文件。

| Agent | 项目级目录 | 用户级目录 |
|---|---|---|
| DeepSeek Harness (`dsh`) | `.dsh/skills/java-guidance/` | `~/.dsh/skills/java-guidance/` |
| Claude Code | `.claude/skills/java-guidance/` | `~/.claude/skills/java-guidance/` |
| Antigravity | `.agents/skills/java-guidance/` | `~/.agents/skills/java-guidance/` |
| Codex | `.agents/skills/java-guidance/` | `$CODEX_HOME/skills/java-guidance/` or `~/.codex/skills/java-guidance/` |
| Pi | `.pi/skills/java-guidance/` | `~/.pi/agent/skills/java-guidance/` |

### 获取仓库

```bash
git clone git@github.com:brookezhu/modern-java-skills.git
cd modern-java-skills
```

也可以在 GitHub 页面下载 ZIP。安装时只需要 `skills/java-guidance/`，不需要复制仓库维护用的 `tests/`。

### Antigravity 全局 Plugin

```bash
mkdir -p ~/.gemini/config/plugins
ln -s "$(pwd)" ~/.gemini/config/plugins/java-guidance
```

### 项目级 Skill

将整个 `skills/java-guidance/` 目录复制到目标项目的 `.agents/skills/java-guidance/`。Claude Code 项目可放到 `.claude/skills/java-guidance/`。

```bash
mkdir -p /path/to/your-project/.agents/skills
cp -R skills/java-guidance /path/to/your-project/.agents/skills/
```

英文入口 `SKILL.md` 是正式规则文件，中文入口 `SKILL_CN.skill` 供阅读对照。两个入口都随目录一并安装，领域指南放在 `references/` 子目录中，不能单独遗漏。

## 更新

npm 安装时重新运行同一条命令并加 `--force`，以当前 npm 包中的 Skill 文件更新安装：

```bash
npx @hfzhu2026/java-guidance@latest install --agent codex --scope project --force
```

从仓库安装的用户可在仓库目录更新，然后重新复制项目级 Skill：

```bash
git pull --ff-only
cp -R skills/java-guidance /path/to/your-project/.agents/skills/
```

Antigravity 符号链接安装会直接使用仓库内容，执行 `git pull --ff-only` 后即可更新。

## 许可

本项目以 MIT License 发布，详见 [LICENSE](./LICENSE)。
