# 数据库与后端设计（Supabase）

## 1. 表结构

### 1.1 books（书目）
- id uuid PK（默认 `gen_random_uuid()`）
- title text not null
- author text null
- isbn text null（建议 unique，允许 null）
- category text null
- publisher text null
- description text null
- total_copies int not null default 0
- created_at timestamptz not null default now()
- updated_at timestamptz not null default now()

建议约束：
- `total_copies >= 0`（CHECK）
- `isbn` 非空时唯一（UNIQUE，允许多 NULL）

### 1.2 loans（借阅记录）
- id uuid PK（默认 `gen_random_uuid()`）
- book_id uuid not null FK -> books(id) on delete restrict
- borrower text not null
- borrowed_at timestamptz not null default now()
- returned_at timestamptz null
- status text not null（'borrowed' | 'returned'）
- note text null
- created_at timestamptz not null default now()
- updated_at timestamptz not null default now()

建议约束：
- `status in ('borrowed','returned')`（CHECK）
- 当 `status='returned'` 时，returned_at 不为空（可用触发器或在 RPC 中保证）

## 2. 库存视图（推荐）

### 2.1 视图：book_inventory
目的：让前端在列表/详情中一次拿到库存相关字段。

输出字段建议：
- book_id（=books.id）
- title、author、isbn、category、publisher、description
- total_copies
- borrowed_count（loans 中 status='borrowed' 的数量）
- available_copies（total_copies - borrowed_count）

实现方式：
- books LEFT JOIN（对 loans 做按 book_id 聚合）得到 borrowed_count，再计算 available_copies。

## 3. 并发一致性（避免“超借”）

### 3.1 推荐：RPC 原子借书
问题：若前端先查库存再插入 loans，在并发情况下可能出现两个请求都看到库存>0，最终插入两条导致超借。

方案：在数据库端通过单个函数完成“检查+插入”，确保原子性。

#### RPC：borrow_book
输入：
- p_book_id uuid
- p_borrower text
- p_note text（可选）

逻辑（关键点）：
- 计算指定 book 的 `available_copies`
- 若 `available_copies <= 0` 则 raise exception（或返回 error code）
- 否则插入一条 loans（status='borrowed'，borrowed_at=now()）
- 返回插入的 loan 记录（或 loan_id）

### 3.2 RPC：return_loan
输入：
- p_loan_id uuid

逻辑（关键点）：
- 仅允许对 status='borrowed' 的记录执行
- 更新 returned_at=now()、status='returned'
- 返回更新后的记录

## 4. RLS（行级安全）建议（MVP）

### 4.1 方案 A（推荐）：启用 Auth，authenticated 可读写
适用：需要最基本的访问控制，不希望匿名写入。

books：
- SELECT：authenticated
- INSERT：authenticated
- UPDATE：authenticated

loans：
- SELECT：authenticated
- INSERT：authenticated
- UPDATE：authenticated

### 4.2 方案 B（可选）：匿名只读库存
适用：对外提供“查询是否有库存”的公开入口。

book_inventory（视图）：
- SELECT：anon + authenticated
books/loans 仍只允许 authenticated 写入。

## 5. 触发器与维护建议（可选）
- updated_at 自动维护：在 books、loans 上用触发器在 UPDATE 时刷新 updated_at。
- 返回状态约束：returned 记录必须有 returned_at（可以在 return_loan 中强制，减少触发器数量）。

