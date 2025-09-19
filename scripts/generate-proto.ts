import { exec } from 'child_process';
import { promisify } from 'util';
import { existsSync, mkdirSync } from 'fs';

const execAsync = promisify(exec);

async function generateProto() {
  // 确保生成目录存在
  const outputDir = './src/proto';
  if (!existsSync(outputDir)) {
    mkdirSync(outputDir, { recursive: true });
  }

  try {
    // 使用ts-proto生成TypeScript类型定义 - 适配grpc-web
    // 不使用换行符，将所有选项放在一行中
    await execAsync(
      `protoc --plugin=protoc-gen-ts_proto=./node_modules/.bin/protoc-gen-ts_proto --ts_proto_out=${outputDir} --ts_proto_opt=esModuleInterop=true --ts_proto_opt=outputServices=grpc-web --ts_proto_opt=useOptionals=messages --ts_proto_opt=env=browser comment.proto`
    );
    
    console.log('TypeScript types generated successfully!');
  } catch (error) {
    console.error('Failed to generate TypeScript types:', error);
    process.exit(1);
  }
}

generateProto();