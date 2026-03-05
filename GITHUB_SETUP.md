# GitHub存储配置指南

## 1. 创建GitHub Personal Access Token

1. 访问 https://github.com/settings/tokens/new
2. 填写Token名称（如：love-story-token）
3. 勾选权限：`repo`（完整仓库访问权限）
4. 点击"Generate token"
5. **复制并保存token**（只显示一次）

## 2. 推送代码到GitHub

```bash
# 如果还没有推送到GitHub
git remote add origin https://github.com/你的用户名/love-story.git
git push -u origin main
git push origin feature/blog-design
```

## 3. 使用网站

1. 运行 `npm start` 或直接打开 `index.html`
2. 首次访问会弹出配置窗口
3. 填写：
   - GitHub用户名
   - 仓库名（love-story）
   - Personal Access Token
4. 点击保存配置

## 数据存储说明

- 数据存储在GitHub仓库的 `data.json` 文件中
- 多设备访问同一仓库可共享数据
- Token存储在sessionStorage中，关闭浏览器后需重新输入
- 每次操作都会自动同步到GitHub

## 安全提示

- Token不会保存在代码中
- 不要将token分享给他人
- 定期更换token以保证安全
