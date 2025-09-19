# 评论服务（gRPC版本）

这个项目是一个使用gRPC与后端交互的评论服务。

## 主要功能

- 创建评论
- 获取评论列表
- 删除评论

## 技术栈

- Vue 3
- TypeScript
- gRPC (使用@grpc/grpc-js和ts-proto)

## 安装依赖

```bash
npm install
```

## 生成TypeScript类型

项目会从`comment.proto`文件生成TypeScript类型定义：

```bash
npm run generate-proto
```

生成的类型文件会放在`src/proto`目录下。

## 开发服务器

```bash
npm run dev
```

## 构建生产版本

```bash
npm run build
```

## 注意事项

### 浏览器兼容性

注意：当前实现使用的是`@grpc/grpc-js`库，这是为Node.js环境设计的。在浏览器中运行时，你会看到一些关于模块外部化的警告。在生产环境中，推荐使用以下方案之一：

1. 使用gRPC-Web库替代@grpc/grpc-js
2. 使用Envoy代理在gRPC和浏览器之间进行转换
3. 使用WebSocket代理

### gRPC服务器配置

当前gRPC客户端配置指向`localhost:50051`，你需要确保有一个运行在该地址的gRPC服务器。在生产环境中，你应该根据实际情况修改这个地址。

## 目录结构

```
├── src/
│   ├── proto/       # 生成的TypeScript类型定义
│   ├── services/    # 服务类
│   └── components/  # Vue组件
├── comment.proto    # gRPC接口定义
├── scripts/         # 工具脚本
│   └── generate-proto.ts  # 生成TypeScript类型的脚本
└── package.json     # 项目配置和依赖
```