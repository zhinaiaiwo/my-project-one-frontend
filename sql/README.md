# 数据库脚本说明

脚本 `health_management.sql` 只依据工作区前端 **my-project-one-frontend** 建表：
`src/views` 每个页面的表单、表格、操作按钮需要什么，就建什么。
字段注释标了 **【页面】**（前端直接读写）或 **【技术】**（后端实现必需，如密码哈希、角色、逻辑删除）。

- 目标库：MySQL 5.7 / 8.0
- 表数量：9 张
- 数据：只建表，不带演示数据
- 库名：`my_project_one`（在脚本 `CREATE DATABASE` 处改）

## 功能覆盖清单（按页面操作逐条核对）

| 前端操作 | 依赖的表/字段 | 结论 |
| --- | --- | --- |
| 用户注册（邮箱 + 验证码） | `user`；验证码存 Redis | ✅ |
| 用户登录（密码 / 验证码两种） | `user.email`、`user.password`；验证码存 Redis | ✅ |
| 管理员注册（授权码 / 邀请码） | `user.role=2`、`admin_invite`（回填 `invitee_id`、`status=1`、`used_time`） | ✅ |
| 更改密码 | `user.password` | ✅ |
| 个人资料、应急联系人 | `user`、`user_emergency_contact` | ✅ |
| 创建 / 加入 / 退出 / 解散家庭 | `family_group`、`family_member` | ✅（“一人一家庭”由后端校验） |
| 家庭名称、邀请码、成员列表 | `family_group`、`family_member` + `user` + `COUNT(*)` | ✅ |
| 选择 / 取消 / 重新申请健康管理员 | `admin_bind_request.status`（-1/0/1/2） | ✅ |
| 管理员审批、已绑定用户列表 | `admin_bind_request` + `user`（`audit_time` 即绑定时间） | ✅ |
| 生成 / 查看管理员邀请码 | `admin_invite` | ✅ |
| 录入 / 修改 / 删除健康数据 | `health_data`（`deleted` 逻辑删除） | ✅ |
| 体重 / 血压 / 血糖 / 睡眠趋势图 | `health_data(record_time)`，按人查询 | ✅ |
| 管理员查看已绑定用户的健康数据 | `admin_bind_request(status=1)` + `health_data(user_id)` | ✅ |
| 发送建议、接收建议、已读状态 | `health_suggestion` | ✅ |
| 总结报告列表 / 详情 | `health_summary` | ✅ |
| 管理员卡片头像、管理员证件照 | `user.avatar`（文件存本地或 OSS，库里只存 URL） | ✅ |
| 健康规则校验 / 预警 / 步数卡路里 | —— | ⏳ 前端没有入口，后续需要时再补表 |

## 表与页面的对应关系

| # | 表 | 来源页面 | 依据的前端对象 |
| --- | --- | --- | --- |
| 1 | `user` | `Account/Login.vue`、`Register.vue`、`AdminLogin.vue`、`AdminRegister.vue`、`home/user/Info/profile.vue`、`home/admin/me/profile.vue` | `loginForm`、`registerForm`、个人资料 `user` |
| 2 | `user_emergency_contact` | `home/user/Info/profile.vue` | `user.emergency` |
| 3 | `family_group` | `home/user/FamilyInformation.vue` | `user.familyname`、`familyDatails`、`InvitationCode` |
| 4 | `family_member` | `home/user/FamilyInformation.vue` | `family[] { name, type, Inviter, JoinTime }`、`user.familytype` |
| 5 | `admin_invite` | `home/admin/InviteManagement.vue`、`Account/AdminRegister.vue` | 表格列、`registerForm.InvitationCode` |
| 6 | `admin_bind_request` | `home/user/ChooseHealthManager.vue`、`home/admin/UserManagement/UserApplication.vue`、`BindUser.vue` | `admin.review`、表格列 |
| 7 | `health_data` | `home/user/EnterHealthInformation.vue`、`HealthInformationDetails.vue`、`admin/.../Details.vue` | `HealthInformation`、`tableData` |
| 8 | `health_suggestion` | `home/user/HealthManagerAdvice.vue`、`home/admin/SuggestionManagement.vue` | `msg{title,data,status}`、`formData{userId,title,detail,SendTime}` |
| 9 | `health_summary` | `home/user/SummaryReport.vue` | 列表 `{title,data}`、详情 `details` |

## 前端“嵌套对象”怎么落到表里

| 前端字段 | 落到哪里 |
| --- | --- |
| `user.familyId` / `familyname` / `familytype` / `familyUserlenth` | `family_member`（当前用户那条的 `family_id`、`member_type`）+ `family_group.family_name`；人数用 `COUNT(*)` |
| `family[].id` / `name` | `family_member.user_id` → `user.username` |
| `family[].type`（0/1/2） | `family_member.member_type` |
| `family[].Inviter` | `family_member.inviter_id` |
| `family[].JoinTime` | `family_member.join_time` |
| 健康表单的 `username`（选中的家庭成员） | `health_data.user_id` |
| 健康表单的 `Source`（当前登录人 ID） | `health_data.recorder_id` |
| 健康列表的 `updateUser` / `HealthInformationId` | `health_data.update_by` / `health_data.id` |
| 建议、报告的 `data` / `receivedTime` / `SendTime` | `send_time` / `create_time` |
| 建议、报告的 `details` / `detail` | `content`（HTML） |

## 字段依据（`user` 表为例）

| 字段 | 类型 | 页面位置 |
| --- | --- | --- |
| `username` | 【页面】 | 注册页「姓名」、个人资料「姓名」（只读）、管理员卡片 |
| `password` | 【技术】 | 登录、注册、更改密码 |
| `email` | 【页面】 | 登录账号、个人资料「邮箱」、已绑定用户「邮箱」 |
| `phone` | 【页面】 | 个人资料「手机」、管理员卡片/详情「电话」、已绑定用户「电话」 |
| `avatar` | 【页面】 | 管理员卡片 `admin.Avatar`；管理员资料「证件照」上传；普通用户可空 |
| `role` | 【技术】 | 两套登录入口 `/login`、`/admin-login` |
| `gender` / `birth_date` / `age` | 【页面】 | 个人资料「性别 / 出生日期 / 年龄」 |
| `create_time` / `update_time` | 【页面】 | 个人资料模型里的 `createTime` / `updateTime` |

## 需要后端保证的约束（表结构不拦）

- **一人同时只能在一个家庭**：`family_member` 只保证 `(family_id, user_id)` 不重复，加入前要查该用户是否已在其他家庭；
- **权限**：只有创建人能解散家庭；创建人/监护人能踢人；只有绑定关系为 `status=1` 的管理员能看该用户数据、发建议；
- **绑定查重**：同一对 `(user_id, admin_id)` 只能有一条 `status=-1` 和一条 `status=1`；
- **解除绑定**：改 `status=2`；查询“当前管理员”时只取 `status=1`，取不到就返回空，前端会回到选择页；
- **邀请码过期**：`admin_invite` 读取时把 `status=-1` 且 `expire_time < NOW()` 的记录视为 `0 已过期`（或定时任务更新）；
- **逻辑删除**：`health_data` 所有查询都要带 `deleted=0`；
- **富文本**：`content` 是 HTML，保存前做 XSS 白名单过滤。

## 刻意没有建的字段/表

| 项 | 原因 |
| --- | --- |
| `nickname` | 全项目 `src` 检索 0 处使用 |
| `user.status`、`last_login_time`、`last_login_ip` | 页面没有账号状态、最后登录展示 |
| `health_data.data_source` | 表单/列表没有“数据来源类型”，`Source` 是录入人 ID（已落到 `recorder_id`） |
| `family_group.create_time`、`invite_expire_time` | 家庭信息页只展示邀请码；要做“邀请码 7 天有效”时再加 |
| `family_member.status`、`quit_time` | 退出/踢出直接删行，页面只判断成员是否在列表 |
| `health_data.create_time` | 页面只用 `record_time` 和 `update_time` |
| `health_suggestion.read_time` | 页面只展示“未读/已读” |
| 步数、卡路里 | 录入表单没有这两项 |
| `health_rule`、`health_alert` | 前端没有对应页面或接口（只出现在报告页的 mock 文案中） |
| `email_verify_code` | 邮箱验证码存 Redis（TTL 5 分钟），不落库 |

## 状态取值

| 字段 | 取值 |
| --- | --- |
| `user.role` | 1 普通用户，2 健康管理员 |
| `family_member.member_type` | 0 创建人，1 监护人，2 被监护人 |
| `admin_invite.status` | -1 待使用，0 已过期，1 已使用 |
| `admin_bind_request.status` | -1 待审批，0 已拒绝，1 已同意，2 已解除 |
| `health_data.sleep_quality` | `Excellent` / `Good` / `Poor`（前端提交值） |
| `health_data.symptoms` | JSON 数组，如 `["headache","fatigue"]`；无则 `["None"]` |

## 执行

```bash
mysql -u root -p < health_management.sql
```

脚本用 `CREATE TABLE IF NOT EXISTS`，可重复执行；需要重建时取消脚本顶部 `DROP TABLE` 注释。

## 与后端衔接

- 密码：`VARCHAR(100)`，BCrypt（60 位）或 MD5（32 位）都放得下，建议 BCrypt。
- 验证码、登录 Token：Redis（`email:code:{email}`、`token:{userId}`），不占表。
- 头像/证件照：文件走本地 `/uploads` 或 OSS，`user.avatar` 只存 URL。
- `content` 是 HTML，前端用 `v-html` 渲染，后端保存前需做 XSS 白名单过滤（如 Jsoup）。
