import axios from 'axios';
import type { Comment as CommentType, GetCommentRequest as GetCommentRequestType, CommentTree as CommentTreeType } from '../types/comment'; // 导入 TypeScript 类型
import { CreateCommentRequest, Comment, GetCommentRequest, CommentTree, DeleteCommentRequest, DeleteResponse } from '../proto/comment';

// 创建HTTP客户端配置
const COMMENT_SERVICE_HOST = 'http://127.0.0.1:8000'; // 后端服务地址和端口，与后端实际端口保持一致

// 将下划线命名的对象转换为驼峰命名
function convertSnakeToCamel(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => convertSnakeToCamel(item));
  }
  
  // 处理时间对象格式（后端返回seconds和nanos）
  if (obj.seconds !== undefined || obj.nanos !== undefined) {
    // 将seconds转换为Date对象
    const timestamp = parseInt(obj.seconds || '0');
    return new Date(timestamp * 1000);
  }
  
  const camelObj: any = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const camelKey = key.replace(/_([a-z])/g, (g: string) => g[1].toUpperCase());
      camelObj[camelKey] = convertSnakeToCamel(obj[key]);
    }
  }
  return camelObj;
}

// 将驼峰命名的对象转换为下划线命名
function convertCamelToSnake(obj: any): any {
  if (obj === null || typeof obj !== 'object') {
    return obj;
  }
  
  if (obj instanceof Array) {
    return obj.map(item => convertCamelToSnake(item));
  }
  
  // 处理Date对象
  if (obj instanceof Date) {
    return {
      seconds: Math.floor(obj.getTime() / 1000).toString(),
      nanos: 0
    };
  }
  
  const snakeObj: any = {};
  for (const key in obj) {
    if (obj.hasOwnProperty(key)) {
      const snakeKey = key.replace(/([A-Z])/g, (g: string) => `_${g.toLowerCase()}`);
      snakeObj[snakeKey] = convertCamelToSnake(obj[key]);
    }
  }
  return snakeObj;
}

// 使用axios封装HTTP调用
function promisifyGrpcCall<TRequest, TResponse>(
  methodName: string,
  requestType: any,
  responseType: any
): (request: TRequest) => Promise<TResponse> {
  return async (request: TRequest): Promise<TResponse> => {
    try {
      // 构造请求URL - 使用用户提供的正确API路径格式
      const requestUrl = `${COMMENT_SERVICE_HOST}/api/v1/comment`;
      console.log(`Making request to: ${requestUrl}`);
      console.log(`Request data:`, request);
      
      // 将请求对象从驼峰命名转换为下划线命名
      const snakeCaseRequest = convertCamelToSnake(request);
      
      // 添加方法名字段，以便后端知道要执行哪个操作
      const requestWithMethod = {
        ...snakeCaseRequest,
        method_name: methodName
      };
      
      let response;
      
      // 根据请求方法类型决定使用GET还是POST
      if (methodName === 'GetComment') {
        // GetComment使用GET请求，将参数放在查询字符串中
        console.log(`Sending GET request to: ${requestUrl}`);
        console.log('Request params:', requestWithMethod);
        
        response = await axios.get(requestUrl, {
          params: requestWithMethod,
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000, // 10秒超时
          validateStatus: function (status) {
            return status >= 200 && status < 300; // 默认值
          },
          withCredentials: true // 添加跨域凭证支持
        });
      } else {
        // 其他请求使用POST请求
        console.log(`Sending POST request to: ${requestUrl}`);
        console.log('Request headers:', {
          'Content-Type': 'application/json'
        });
        console.log('Request data (after transformation):', requestWithMethod);
        
        response = await axios.post(requestUrl, requestWithMethod, {
          headers: {
            'Content-Type': 'application/json'
          },
          timeout: 10000, // 10秒超时
          validateStatus: function (status) {
            return status >= 200 && status < 300; // 默认值
          },
          withCredentials: true // 添加跨域凭证支持
        });
      }
      
      console.log(`Request successful, status: ${response.status}`);
      
      // 将下划线命名的响应数据转换为驼峰命名格式
      const data = convertSnakeToCamel(response.data);
      console.log(`Response data for ${methodName}:`, data);
      
      return data as TResponse;
    } catch (error) {
      console.error(`Error in ${methodName}:`, error);
      console.error(`Error details:`, error);
      // 如果是axios错误，打印更详细的信息
      if (error instanceof Error) {
        console.error('Error message:', error.message);
      }
      
      // 使用类型守卫检查error是否具有axios错误的结构
      if (typeof error === 'object' && error !== null) {
        if ('response' in error) {
          const axiosError = error as { response?: { data?: any, status?: number, headers?: any } };
          if (axiosError.response) {
            console.error('Response data:', axiosError.response.data);
            console.error('Response status:', axiosError.response.status);
            console.error('Response headers:', axiosError.response.headers);
          }
        } else if ('request' in error) {
          const axiosError = error as { request?: any };
          console.error('No response received:', axiosError.request);
        } else if ('config' in error) {
          const axiosError = error as { config?: any };
          console.error('Request config:', axiosError.config);
        }
      }
      
      // 不使用mock数据，直接抛出错误
      throw error;
    }
  };
}

// 评论服务类
export class CommentService {
  // 创建评论
  static async createComment(request: CreateCommentRequest): Promise<Comment> {
    try {
      // 调用HTTP服务
      const comment = await promisifyGrpcCall<CreateCommentRequest, Comment>(
        'CreateComment',
        CreateCommentRequest,
        Comment
      )(request);
      return comment;
    } catch (error) {
      console.error('Failed to create comment:', error);
      throw error;
    }
  }

  // 获取评论列表
  static async getComments(request: GetCommentRequest): Promise<CommentTree> {
    try {
      // 调用HTTP服务
      const commentTree = await promisifyGrpcCall<GetCommentRequest, CommentTree>(
        'GetComment',
        GetCommentRequest,
        CommentTree
      )(request);
      return commentTree;
    } catch (error) {
      console.error('Failed to get comments:', error);
      throw error;
    }
  }

  // 删除评论
  static async deleteComment(request: DeleteCommentRequest): Promise<DeleteResponse> {
    try {
      // 调用HTTP服务
      const deleteResponse = await promisifyGrpcCall<DeleteCommentRequest, DeleteResponse>(
        'DeleteComment',
        DeleteCommentRequest,
        DeleteResponse
      )(request);
      return deleteResponse;
    } catch (error) {
      console.error('Failed to delete comment:', error);
      throw error;
    }
  }
}