# my-project-one-frontend

智能健康管理分析系统前端，使用 **Vue 3 + Vite + Element Plus + Pinia + Vue Router + ECharts + TipTap**。

完整项目说明见仓库根目录的 `README.md`。

## 启动

```bash
npm install
npm run dev
```

- 用户端：<http://localhost:3000>
- 管理端：<http://localhost:3000/admin-login>
- `/api` 与 `/uploads` 已代理到 `http://localhost:8080`，后端需先启动。

## 构建

```bash
npm run build
npm run preview
```

## 目录

```text
src/
├─ views/
│  ├─ Account/            登录、注册、管理员登录/注册
│  ├─ PageOne/            用户端 / 管理端布局
│  ├─ home/user/          用户端业务页面（健康数据、家庭、建议、报告、资料）
│  ├─ home/admin/         管理端业务页面（申请审批、已绑定用户、邀请、建议）
│  └─ ERROR/              404
├─ request-API/           axios 实例与接口封装
├─ router/                路由 + 登录/角色守卫
├─ stores/                token、用户信息（持久化到 localStorage）
└─ assets/                全局样式与图片
```

## 登录态

- 登录成功后把 `accessToken` / `refreshToken` 存入 Pinia，并持久化到 localStorage（key：`pinia-token`、`pinia-userInfo`）。
- `request.js` 自动附带 `Authorization: Bearer <accessToken>`。
- 收到 401 时用 `refreshToken` 调用 `/user/refresh`，成功后重放原请求；失败则清空登录态并跳转登录页。
- 路由守卫：未登录访问业务页跳登录；普通用户访问 `/admin/**` 跳回用户首页；已登录访问登录/注册页跳回首页。

## 页面说明

| 路由 | 页面 |
| --- | --- |
| `/` | 用户首页（重定向到录入健康信息） |
| `/enter-health-information` | 健康数据录入 / 修改 / 删除 / 历史表格 |
| `/health-information-details` | 家庭成员健康趋势图 |
| `/choose-health-manager` | 选择健康管理员、查看绑定状态与建议 |
| `/health-manager-advice` | 健康管理员建议列表 / 详情 |
| `/family-information` | 家庭创建、加入、成员管理、邀请码 |
| `/summary-report` | 月度健康总结报告（生成 / 重新生成 / 查看） |
| `/profile`、`/UpdataPassword` | 个人资料、修改密码 |
| `/admin/UserManagement` | 管理员审批用户申请 |
| `/admin/User-bind` | 已绑定用户 |
| `/admin/Invite-Management` | 管理员邀请码 |
| `/admin/Suggestion-Management` | 发送建议 / 发送记录 |
| `/admin/profile`、`/admin/UpdataPassword` | 管理员资料、修改密码 |

> 健康建议与报告正文来自后端富文本，渲染前均使用 DOMPurify 过滤。

## 环境要求

- Node.js `^22.18.0 || >=24.12.0`（见 `package.json`）
- 后端运行在 `http://localhost:8080`，如需修改代理地址请编辑 `vite.config.js`。
