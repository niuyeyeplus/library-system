# 前端调用约定（Supabase）

## 1. 约定与原则
- 前端使用 Supabase JS Client 直接访问表/视图与 RPC。
- 借书/还书使用 RPC，避免并发超借与业务规则分散在前端。
- 所有错误提示尽量映射为用户可理解文案（库存不足/参数缺失/权限不足/网络失败）。

## 2. 数据读取

### 2.1 获取书籍库存列表
来源：`book_inventory` 视图

输入（前端参数）：
- q：搜索关键字（可选，匹配 title/author/isbn）
- category：分类（可选）
- page、pageSize：分页（可选）

输出：
- book_id, title, author, isbn, category, total_copies, borrowed_count, available_copies

错误：
- 401/权限不足：引导登录（若启用 Auth）
- 网络错误：提示重试

### 2.2 获取书籍详情（含库存）
来源：`book_inventory` 按 book_id 查询

输出：
- 视图字段全量

可选扩展：
- 最近借阅：从 loans 查询 book_id=... 按 borrowed_at desc limit N

## 3. 写入动作

### 3.1 新增书目
表：books

输入：
- title（必填）
- total_copies（必填，>=0）
- author/isbn/category/publisher/description（可选）

返回：
- 新书 books 记录（含 id）

错误映射：
- title 缺失：前端表单拦截
- total_copies 非法：前端拦截；数据库 CHECK 失败也要提示“总册数需为非负整数”
- isbn 唯一冲突：提示“ISBN 已存在”（若启用 unique）

### 3.2 编辑书目
表：books

输入：
- id（必填）
- 可更新字段同新增

额外规则：
- total_copies 不能小于已借出未归还数量

返回：
- 更新后的 books 记录

错误映射：
- 规则不满足：提示“总册数不能小于当前借出数量”

## 4. 借书/还书（RPC）

### 4.1 借书：borrow_book
调用：`rpc('borrow_book', { p_book_id, p_borrower, p_note })`

输入：
- p_book_id：uuid（必填）
- p_borrower：text（必填）
- p_note：text（可选）

成功返回（建议）：
- loan_id、book_id、borrower、borrowed_at、status

失败返回（建议用 exception message 或约定 code）：
- 库存不足：提示“库存不足，无法借出”
- 参数缺失：提示“请填写借阅人信息/请选择书籍”
- 权限不足：提示“需要登录或无权限”

### 4.2 还书：return_loan
调用：`rpc('return_loan', { p_loan_id })`

输入：
- p_loan_id：uuid（必填）

成功返回：
- 更新后的 loan（status='returned'，returned_at 有值）

失败映射：
- 记录不存在：提示“借阅记录不存在”
- 已归还：提示“该记录已归还”
- 权限不足：提示“需要登录或无权限”

## 5. 借阅列表

### 5.1 当前借出列表
表：loans

查询条件：
- status='borrowed'
- 可选搜索 borrower
- 可 join book_inventory 或 books 以展示书名

输出字段建议：
- loan_id、book_id、title、borrower、borrowed_at、note

