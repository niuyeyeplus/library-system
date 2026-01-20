# 图书馆管理系统 PRD（MVP）

## 1. 项目概述
- **目标**：实现一个轻量图书馆管理系统，覆盖新书登记、借书/还书、库存判断（是否有可借库存）。
- **技术栈**：
  - 后端：Supabase（海外版）Postgres +（可选）Auth + RLS
  - 前端：Vue 3 + Vite（建议 TypeScript + Pinia + Vue Router）
- **交付形式**：前端 Web 应用 + Supabase 数据库与策略配置（无自建传统后端服务，默认前端直连 Supabase）。

## 2. 业务边界与假设
- 不包含：预约、罚金、逾期提醒、多分馆、多角色细粒度权限、外部 ISBN 数据源对接。
- 借阅人信息：MVP 用单字段 `borrower`（如姓名/工号/学号）即可，不强制建立借阅人档案表。
- 库存口径：`可借册数 = total_copies - 当前未归还借阅数`。

## 3. 角色与使用场景
- **管理员（馆员）**：登记新书、维护库存、办理借出/归还、查看借阅情况。
- **查询者（可选）**：搜索书籍，查看是否可借与剩余可借数。

## 4. 核心用户故事
1. 作为管理员，我可以登记新书并设置总册数，便于上架管理。
2. 作为管理员，我可以办理借书，若库存不足则系统阻止借出。
3. 作为管理员，我可以办理还书，库存即时回补。
4. 作为查询者，我可以搜索书籍并看到可借状态与剩余可借数。

## 5. 功能需求（MVP）

### 5.1 新书登记（Books）
- **新增书目**
  - 必填：书名（title）、总册数（total_copies，非负整数）
  - 可选：作者（author）、ISBN（isbn）、分类（category）、出版社（publisher）、简介（description）
  - 成功后在列表可见，库存计算正确。
- **编辑书目**
  - 支持修改书目信息与总册数
  - 约束：`total_copies >= 已借出未归还数量`，否则禁止保存并提示原因。

### 5.2 书籍查询与库存判断（Inventory）
- **列表展示字段**
  - title、author、isbn、category
  - total_copies、borrowed_count、available_copies、状态（可借/无库存）
- **搜索**
  - 支持按 title/author/isbn 模糊搜索
  - 可选：按分类筛选
- **详情页**
  - 展示书籍完整信息
  - 可选：展示最近借阅记录（最近 N 条）

### 5.3 借书（Borrow）
- **借书录入**
  - 选择书目（book_id）
  - 借阅人 borrower（必填）
  - 备注 note（可选）
  - 借出时间 borrowed_at（默认当前时间）
- **规则**
  - 若 `available_copies <= 0`，阻止借出并提示“库存不足”
  - 成功后生成借阅记录（status=borrowed）
  - 并发安全：推荐通过数据库 RPC 原子校验与写入（见 db-schema.md）

### 5.4 还书（Return）
- **归还入口**
  - 在“当前借出”列表/详情中对未归还记录执行归还
- **规则**
  - 仅允许对 status=borrowed 的记录归还
  - 归还时写入 returned_at（默认当前时间）并更新 status=returned

## 6. 业务规则与错误提示
- 库存不足：借书动作返回“库存不足”，前端提示明确。
- 参数校验：
  - title 不能为空
  - total_copies 为非负整数
  - borrower 不能为空
- 权限不足：提示“无权限/需要登录”，并引导登录（若启用 Auth）。

## 7. 权限与安全（MVP 推荐）
- 推荐启用 Supabase Auth + RLS：
  - authenticated 用户可对 books、loans 读写（select/insert/update）
  - 可选：匿名用户仅可读取库存视图（只读公开查询）
- 不在前端保存 service role key，不在客户端暴露敏感密钥。

## 8. 数据与接口概要（高层）
- 数据表：books、loans（见 db-schema.md）
- 库存聚合：book_inventory 视图（见 db-schema.md）
- 借书/还书：建议使用 RPC（borrow_book / return_loan）确保一致性（见 db-schema.md 与 api-contract.md）

## 9. 前端信息架构（概要）
- 页面：书籍列表、书籍登记/编辑、书籍详情（含借书入口）、借阅列表（含归还）
- 路由建议（对齐 ui-sitemap.md）：
  - /books：书籍列表 + 搜索 + 库存状态
  - /books/new：新书登记
  - /books/:id：书籍详情 + 借书入口
  - /loans：当前借出列表 + 归还
  - /login（可选）：启用 Auth 时提供登录
- 关键交互：搜索、借书校验、归还确认、失败提示（见 ui-sitemap.md）

## 10. 非功能需求
- 可用性：关键失败场景（库存不足/权限不足/网络失败）提示清晰。
- 性能：列表分页/按需加载（数据量大时启用）。
- 可维护性：前端类型与数据库 schema 对齐，统一错误处理与提示规范。

## 11. 验收标准（MVP）
- 能成功登记新书并在列表展示。
- 借书时库存充足可借出，库存为 0 时不可借出且提示明确。
- 归还后可借册数回升，列表与详情库存展示一致。
- 查询能准确展示 total_copies / borrowed_count / available_copies。

## 12. 文档产出
- PRD.md：产品需求与前后端边界
- db-schema.md：表结构、视图、RLS、RPC 说明
- api-contract.md：前端调用约定与错误映射
- ui-sitemap.md：页面结构与关键交互
