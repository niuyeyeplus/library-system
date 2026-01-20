# 图书馆管理系统 Web（Vue3 + Supabase）

## 1. 环境变量
复制 `.env.example` 为 `.env.local`，填写：
- `VITE_SUPABASE_URL`
- `VITE_SUPABASE_ANON_KEY`

## 2. 安装依赖
```sh
npm install
```

## 3. 启动开发环境
```sh
npm run dev
```

## 4. 权限说明
- 本项目默认按 `../supabase/sql/04_rls.sql` 启用 RLS，并要求登录后读写。
- 请先在 Supabase 控制台创建用户账号（Auth -> Users），再访问 `/login` 登录。

## 5. 部署到线上（推荐 Vercel 或 Netlify）

### 5.1 线上部署前检查清单
- 已在 Supabase SQL Editor 执行 `../supabase/sql` 下的 01-04 文件
- 已在 Supabase 控制台创建至少 1 个 Auth 用户
- 前端仅使用 anon key（不要使用 service_role key）

### 5.2 Supabase 控制台配置（建议）
路径：Authentication -> URL Configuration
- Site URL：设置为你的线上域名（例如 `https://your-app.vercel.app`）
- Redirect URLs：加入你的线上域名与本地开发地址（例如 `http://127.0.0.1:5173`）

### 5.3 部署到 Vercel
1. 把 `C:\\trae\\ZhipuTest` 推送到 Git 仓库（GitHub/GitLab 均可）
2. 在 Vercel 导入该仓库，新建项目
3. Build 配置：
   - Root Directory：`ZhipuTest/web`
   - Build Command：`npm run build`
   - Output Directory：`dist`
4. Environment Variables（Project Settings -> Environment Variables）：
   - `VITE_SUPABASE_URL` = Supabase Project URL
   - `VITE_SUPABASE_ANON_KEY` = Supabase anon public key
5. 触发一次部署，部署完成后访问域名即可

说明：
- 本项目使用 history 路由；`web/vercel.json` 已包含重写规则，保证 `/books` 等直达可用。

### 5.4 部署到 Netlify
1. 把 `C:\\trae\\ZhipuTest` 推送到 Git 仓库
2. 在 Netlify 新建站点并选择该仓库
3. Build 配置（Netlify UI 中可填；仓库中也提供了 `web/netlify.toml`）：
   - Base directory：`web`
   - Build command：`npm run build`
   - Publish directory：`web/dist`
4. Environment Variables（Site configuration -> Environment variables）：
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
5. 部署完成后访问站点域名

说明：
- `web/netlify.toml` 已配置 SPA 重写：所有路由指向 `/index.html`。
