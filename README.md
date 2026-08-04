# 云阁 CloudPavilion Frontend

云阁家庭图书馆的独立前端项目，面向现有 Django API `/api/v1/`。

## 本地运行

```bash
npm install
cp .env.example .env.local
npm run dev
```

默认会连接 `http://127.0.0.1:8000/api/v1`。如果后端部署在其他地址，修改 `.env.local`：

```dotenv
VITE_API_BASE_URL=https://api.example.com/api/v1
```

## 页面

- 工作台：家庭藏书状态、流通 Bento、阅读动态和推荐
- 藏书：搜索、添加书名、查看实体副本
- 详情：借出、预约和副本状态
- 借阅：归还、续借和历史记录
- 预约：查看并取消预约队列
- 通知：单条或批量标记已读
- 报告：年度借阅趋势和推荐
- 设置：家庭信息与成员角色

## 后端约定

登录使用 JWT。保护请求自动携带 `Authorization: Bearer <access-token>`；家庭级请求自动携带 `X-Family-ID`。Access Token 失效时会自动刷新一次，刷新失败则清除本地会话并回到登录页。

后端开发环境可在另一个终端启动：

```bash
/opt/anaconda3/envs/cloudp/bin/python manage.py runserver --settings=cloudpavilion.settings_dev
```

## 验证

```bash
npm run lint
npm test -- --run
npm run build
```

界面采用 Outfit 字体、深墨绿/纸张白/陶土橙主题，并使用 GSAP 实现工作台滚动文字显现和图片缩放淡入；在 `prefers-reduced-motion` 下会退化为静态布局。

依赖审计目前会提示 React Router 的 RSC/SSR 相关公告。本项目只使用浏览器端声明式路由，不启用 RSC、Server Actions、SSR 或 `ScrollRestoration`；后续若引入服务端渲染，必须先升级到公告修复版本并重新审计。
