# Supabase 配置与执行顺序

## 1. 在 Supabase 控制台执行 SQL
在 Supabase Dashboard -> SQL Editor 中按顺序执行：
1. `sql/01_schema.sql`
2. `sql/02_inventory_view.sql`
3. `sql/03_rpc.sql`
4. `sql/04_rls.sql`

## 2. Auth 与密钥
- 前端只使用 anon key（不要使用 service role key）。
- 若启用 RLS（本项目默认启用），请使用 Supabase Auth 登录后再进行写操作。

## 3. 冒烟验证（SQL Editor 可执行）
1. 新增一本书：
   - title='测试书'，total_copies=1
2. 调用 `borrow_book` 借出一次，应成功
3. 再借一次，应失败（错误信息包含“库存不足”）
4. 调用 `return_loan` 归还，应成功
5. 再借一次，应成功，`book_inventory.available_copies` 变化正确

