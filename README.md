# Comment Front

一个基于Vue 3和TypeScript的评论服务前端应用，使用gRPC与后端进行通信。

## 项目介绍

Comment Front是一个现代化的评论系统前端实现，提供完整的评论交互功能，包括评论的创建、查看和删除等操作。该项目采用Vue 3的组合式API和TypeScript开发，通过gRPC与后端服务进行高效通信。

## 技术栈

- Vue 3（组合式API）
- TypeScript
- gRPC Web
- Vite（构建工具）
- Pinia（状态管理）

## 快速开始

### 环境要求

- Node.js 16+ 
- npm 7+ 或 yarn 1.22+

### 安装依赖

```bash
# 使用npm
npm install

# 或使用yarn
# yarn install
```

### 生成gRPC TypeScript类型

项目使用Protocol Buffers定义接口，需要先生成对应的TypeScript类型定义：

```bash
npm run generate-proto
```

生成的类型文件将位于`src/proto`目录下。

### 启动开发服务器

```bash
npm run dev
```

开发服务器启动后，可在浏览器中访问 http://localhost:3000 查看应用。

### 构建生产版本

```bash
npm run build
```

构建后的文件将位于`dist`目录，可用于部署。

## 项目结构

```
├── src/
│   ├── components/      # Vue组件
│   │   └── comment/     # 评论相关组件
│   ├── proto/           # 自动生成的gRPC类型定义
│   ├── services/        # 服务层，封装API调用
│   ├── stores/          # Pinia状态管理
│   ├── types/           # 自定义类型定义
│   ├── utils/           # 工具函数
│   ├── App.vue          # 应用根组件
│   ├── main.ts          # 应用入口文件
│   └── vite-env.d.ts    # Vite环境类型声明
├── comment.proto        # gRPC接口定义文件
├── scripts/             # 辅助脚本
│   └── generate-proto.ts # 生成TypeScript类型的脚本
└── package.json         # 项目配置和依赖管理
```

## 功能特性

- **评论列表展示**：以清晰的结构展示评论内容和时间信息
- **评论创建**：支持用户提交新评论
- **评论删除**：允许用户删除自己的评论
- **实时数据更新**：通过gRPC保持前端数据与后端的同步
- **响应式设计**：适配不同设备屏幕尺寸

## 配置说明

### gRPC服务配置

gRPC客户端默认配置指向`localhost:50051`。如需修改服务端地址，可在`src/services/commentService.ts`文件中调整连接配置。

## 浏览器兼容性

该项目使用现代Web技术构建，支持以下主流浏览器：

- Chrome (最新2个版本)
- Firefox (最新2个版本)
- Safari (最新2个版本)
- Edge (最新2个版本)

## 开发指南

### 代码风格

项目使用Prettier进行代码格式化，遵循Vue和TypeScript的最佳实践。

### 提交规范

建议使用语义化版本控制的提交消息格式：

```
<type>[optional scope]: <description>

[optional body]

[optional footer(s)]
```

其中type可以是：
- feat: 添加新功能
- fix: 修复bug
- docs: 文档更新
- style: 代码格式调整
- refactor: 代码重构，不涉及功能变更
- test: 添加或修改测试
- chore: 构建流程或辅助工具变动

## License

MIT