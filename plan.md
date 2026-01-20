# 图书馆管理系统实施计划（Supabase 海外版 + Vue3）

生成时间：2026-01-20 13:20:14

## 1. 目标与范围
- **MVP 目标**：新书登记、借书/还书、库存判断（是否可借/剩余可借数）。
- **不做项**：预约、罚金、逾期提醒、多分馆、多角色细粒度权限、外部 ISBN 数据源对接。
- **库存口径**：`available_copies = total_copies - borrowed_count(未归还借阅数)`。

## 2. 验收清单（对齐 PRD）
- [ ] 可登记新书并在列表展示
- [ ] 借书库存充足可借出
- [ ] 库存为 0 时不可借出且提示明确
- [ ] 归还后可借册数回升，列表与详情展示一致
- [ ] 列表/详情准确展示 total_copies / borrowed_count / available_copies

## 3. 后端实施（Supabase）

### 3.1 建表：books
- [ ] 创建 `books` 表（字段同 db-schema.md）
- [ ] 约束：
  - [ ] `total_copies >= 0`
  - [ ] （可选）`isbn` 非空时唯一
- [ ] 确认新增与更新可正常写入/读取

### 3.2 建表：loans
- [ ] 创建 `loans` 表（字段同 db-schema.md）
- [ ] 约束：
  - [ ] `status in ('borrowed','returned')`
  - [ ] （通过 RPC 保证）returned 记录必须有 returned_at
- [ ] 外键：
  - [ ] `book_id -> books(id)`，on delete restrict

### 3.3 库存视图：book_inventory
- [ ] 创建 `book_inventory` 视图：books + loans 聚合
- [ ] 输出字段：
  - [ ] book_id、title、author、isbn、category、publisher、description
  - [ ] total_copies、borrowed_count、available_copies
- [ ] 校验：
  - [ ] 插入 1 本书 total_copies=1
  - [ ] 借出 1 次后 available_copies=0
  - [ ] 归还后 available_copies=1

### 3.4 RPC：并发安全借书/还书
目标：避免并发情况下“超借”，把规则集中到数据库端。

#### 3.4.1 borrow_book
- [ ] 创建函数 `borrow_book(p_book_id uuid, p_borrower text, p_note text default null)`
- [ ] 逻辑：
  - [ ] 计算指定 book 的 available_copies
  - [ ] 若 `available_copies <= 0`：抛出异常（message 可设为 “库存不足”）
  - [ ] 否则插入 loans（status='borrowed'，borrowed_at=now()）
  - [ ] 返回插入的 loan（或 loan_id）

#### 3.4.2 return_loan
- [ ] 创建函数 `return_loan(p_loan_id uuid)`
- [ ] 逻辑：
  - [ ] 仅允许 status='borrowed' 的记录归还
  - [ ] 更新 returned_at=now()、status='returned'
  - [ ] 返回更新后的 loan

### 3.5 RLS（行级安全）
推荐默认使用：启用 Auth，仅登录用户可读写（MVP 够用）。

- [ ] 开启 RLS：books、loans
- [ ] 策略（方案 A）：
  - [ ] books：authenticated 可 select/insert/update
  - [ ] loans：authenticated 可 select/insert/update
- [ ] （可选）策略（方案 B）：匿名只读库存
  - [ ] book_inventory：anon + authenticated 可 select

### 3.6 后端冒烟用例（手工验证）
- [ ] 新增书：total_copies=1
- [ ] 借书（borrow_book）：成功 1 次
- [ ] 再借一次：失败且提示“库存不足”
- [ ] 归还（return_loan）：成功
- [ ] 再借一次：成功

## 4. 前端实施（Vue3）

### 4.1 工程初始化
- [ ] 创建 Vue3 + Vite 工程（建议 TypeScript）
- [ ] 接入 Vue Router
- [ ] （可选）接入 Pinia（用于 books/loans/auth 状态）
- [ ] 规划基础目录：
  - [ ] lib/supabase（客户端与数据访问）
  - [ ] pages（路由页面）
  - [ ] components（表格/表单/弹窗复用）

### 4.2 Supabase 连接与配置
- [ ] 在前端以环境变量方式配置：
  - [ ] SUPABASE_URL
  - [ ] SUPABASE_ANON_KEY
- [ ] 封装统一错误映射（对齐 api-contract.md 文案：库存不足/权限不足/网络错误）

### 4.3 数据访问（对齐 api-contract.md）
- [ ] 读取库存列表：查询 `book_inventory`
- [ ] 读取书籍详情：按 book_id 查询 `book_inventory`
- [ ] 新增/编辑书目：写入 `books`
- [ ] 借书：调用 RPC `borrow_book`
- [ ] 还书：调用 RPC `return_loan`
- [ ] 当前借出列表：查询 loans（status='borrowed'）并展示书名（join books 或二次查询）

### 4.4 页面实现（对齐 ui-sitemap.md）

#### /books（书籍列表）
- [ ] 展示：搜索框 + 列表（含 total/borrowed/available 与状态）
- [ ] 状态规则：available_copies=0 显示“无库存”
- [ ] 操作：跳转详情、新增书目入口

#### /books/new（新书登记）
- [ ] 表单：title、total_copies 必填；其余可选
- [ ] 校验：total_copies 非负整数
- [ ] 提交成功跳转列表或详情

#### /books/:id（书籍详情 + 借书）
- [ ] 展示：书籍信息 + 库存信息
- [ ] 借书入口：available_copies>0 可用
- [ ] 借书表单：borrower 必填、note 可选
- [ ] 成功后刷新库存信息

#### /loans（借阅管理）
- [ ] 列表：当前借出（status=borrowed）
- [ ] 归还：二次确认 + 调用 return_loan + 刷新列表

#### /login（可选）
- [ ] 若启用 Auth：提供登录页并接入 session 管理

### 4.5 前端交互规范
- [ ] loading：列表加载与提交按钮状态
- [ ] 防重复提交：提交期间禁用按钮
- [ ] 错误提示：
  - [ ] 库存不足：提示明确且不丢失输入
  - [ ] 权限不足：引导登录
  - [ ] 网络错误：提示重试

## 5. 联调与测试（端到端）
- [ ] 从 /books/new 新增书 total_copies=1
- [ ] 在 /books 列表看到 available=1
- [ ] 在 /books/:id 借出后 available=0
- [ ] 再借一次失败（库存不足）
- [ ] 在 /loans 归还后，列表移除并且书籍 available=1

## 6. 部署与交付
- [ ] Supabase：确认 RLS 与 RPC 权限符合预期（匿名/登录访问路径清晰）
- [ ] 前端：部署到静态站点，配置环境变量（仅 anon key）并验证可用

## 7. 文档索引
- PRD：PRD.md
- 数据库与安全：db-schema.md
- 前端调用约定：api-contract.md
- 页面与交互：ui-sitemap.md

## 8. 路径说明
- 当前环境生成文件位于工作区：`C:\\trae\\ZhipuTest\\plan.md`
- 若需要复制到你的本机目标目录：`C:\\ZhipuTest\\`，可执行：

```powershell
New-Item -ItemType Directory -Force "C:\\ZhipuTest" | Out-Null
Copy-Item -Force "C:\\trae\\ZhipuTest\\*" "C:\\ZhipuTest\\"
```
