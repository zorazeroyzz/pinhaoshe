# 拼好摄 - 二次元摄影预约平台

一款专为二次元摄影爱好者打造的微信小程序，连接Coser与摄影师，轻松完成约拍、档期管理与作品展示。

## 功能特性

- **发现广场** - 瀑布流浏览优质二次元摄影作品，发现精彩内容
- **摄影师列表** - 浏览摄影师主页、查看作品集与风格标签
- **Coser列表** - 发现优秀Coser，查看角色展示与个人简介
- **约拍发布** - 发布约拍需求，自定义时间、地点、风格等信息
- **档期管理** - 摄影师可设置可用档期，Coser可在线预约
- **在线预约** - 选择心仪的摄影师或Coser，一键提交预约
- **订单管理** - 查看预约状态、历史订单，支持取消与确认
- **个人中心** - 编辑个人资料、管理作品、查看我的档期

## 技术栈

- **框架**: 微信小程序原生开发
- **视图层**: WXML + WXSS
- **逻辑层**: JavaScript
- **配置**: JSON

## 快速开始

### 微信开发者工具导入

1. 下载并安装 [微信开发者工具](https://developers.weixin.qq.com/miniprogram/dev/devtools/download.html)
2. 打开微信开发者工具，选择「导入项目」
3. 选择本项目根目录（`pinhaoshe/`）
4. 填入你的 AppID（或使用测试号）
5. 点击「确定」即可预览和调试

### Docker 部署（项目展示页）

使用 Docker Compose 一键启动项目展示页面：

```bash
# 构建并启动服务
docker-compose up -d

# 访问展示页面
# http://localhost:8080
```

停止服务：

```bash
docker-compose down
```

## 项目结构

```
pinhaoshe/
├── app.js                    # 小程序入口逻辑
├── app.json                  # 小程序全局配置
├── app.wxss                  # 全局样式
├── sitemap.json              # 站点地图配置
├── project.config.json       # 项目配置文件
├── Dockerfile                # Docker 镜像构建文件
├── docker-compose.yml        # Docker Compose 编排文件
├── nginx.conf                # Nginx 服务器配置
├── pages/                    # 页面目录
│   ├── index/                # 发现页（首页）
│   ├── login/                # 登录页
│   ├── photographer/         # 摄影师列表页
│   ├── photographer-detail/  # 摄影师详情页
│   ├── coser/                # Coser 列表页
│   ├── coser-detail/         # Coser 详情页
│   ├── publish/              # 发布约拍页
│   ├── schedule/             # 档期管理页
│   ├── booking/              # 在线预约页
│   ├── profile/              # 个人中心页
│   ├── edit-profile/         # 编辑资料页
│   ├── my-orders/            # 我的订单页
│   └── my-schedule/          # 我的档期页
├── components/               # 自定义组件
│   ├── order-card/           # 订单卡片组件
│   ├── photo-card/           # 图片卡片组件
│   ├── tab-bar/              # 标签栏组件
│   └── waterfall/            # 瀑布流组件
├── images/                   # 图片资源
│   └── mock/                 # 模拟数据图片
├── utils/                    # 工具模块
│   ├── api.js                # 接口请求封装
│   ├── mock.js               # 模拟数据
│   └── util.js               # 通用工具函数
├── styles/                   # 公共样式
└── docs/                     # 项目文档
    └── index.html            # 项目展示页
```

## 页面概览

| 页面 | 路径 | 说明 |
|------|------|------|
| 发现 | `pages/index/index` | 首页瀑布流展示摄影作品 |
| 登录 | `pages/login/login` | 用户登录与授权 |
| 摄影师列表 | `pages/photographer/photographer` | 浏览摄影师 |
| 摄影师详情 | `pages/photographer-detail/photographer-detail` | 摄影师主页与作品 |
| Coser 列表 | `pages/coser/coser` | 浏览Coser |
| Coser 详情 | `pages/coser-detail/coser-detail` | Coser主页与角色展示 |
| 发布约拍 | `pages/publish/publish` | 创建约拍需求 |
| 档期管理 | `pages/schedule/schedule` | 设置可用时间 |
| 在线预约 | `pages/booking/booking` | 提交预约请求 |
| 个人中心 | `pages/profile/profile` | 个人信息与设置 |
| 编辑资料 | `pages/edit-profile/edit-profile` | 修改个人资料 |
| 我的订单 | `pages/my-orders/my-orders` | 预约订单列表 |
| 我的档期 | `pages/my-schedule/my-schedule` | 已设置的档期 |
