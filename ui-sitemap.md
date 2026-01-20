# 前端页面结构与关键交互（Vue3）

## 1. 路由与页面

### /books（书籍列表）
目标：快速查询书籍与库存状态。

展示：
- 搜索框（title/author/isbn）
- 分类筛选（可选）
- 表格字段：书名、作者、分类、总册数、已借出、可借册数、状态、操作

操作：
- “新增书目”按钮 -> /books/new
- “查看详情” -> /books/:id

关键交互：
- available_copies=0 时，状态显示“无库存”，并在借书入口处禁用操作。

### /books/new（新书登记）
表单字段：
- title（必填）
- total_copies（必填，非负整数）
- author/isbn/category/publisher/description（可选）

交互：
- 提交成功后跳转到 /books 或详情页
- ISBN 冲突提示（若启用 unique）

### /books/:id（书籍详情）
展示：
- 书籍信息全量
- 库存信息：total/borrowed/available

操作：
- “借书”按钮（available_copies>0 时可用）
  - 弹窗/侧栏表单：borrower（必填）、note（可选）
  - 提交调用 borrow_book RPC
  - 成功后刷新详情库存

可选：
- 最近借阅记录（最近 N 条）

### /loans（借阅管理）
分区：
- 当前借出（status=borrowed）列表为主

展示字段：
- 书名、借阅人、借出时间、备注、操作（归还）

操作：
- “归还”按钮
  - 二次确认
  - 调用 return_loan RPC
  - 成功后从列表移除并提示成功

### /login（可选）
当启用 Auth 时提供：
- 邮箱+密码登录（或 Magic Link）
- 登录后返回上次页面

## 2. 公共交互规范
- 全局加载态：列表与提交按钮有 loading 状态，避免重复提交。
- 错误提示：
  - 库存不足：明确提示并保持表单可编辑
  - 权限不足：提示登录入口
  - 网络失败：提示重试
- 表单校验：
  - title、borrower 必填
  - total_copies 必须是非负整数

## 3. 状态管理建议（可选）
- booksStore：列表数据、搜索参数、分页、当前详情
- loansStore：当前借出列表、归还操作状态
- authStore（若启用）：session、user、登录/登出

