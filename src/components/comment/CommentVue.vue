<template>
  <div class="comment-container">
    <!-- 评论输入框 -->
    <div class="comment-input-section">
      <img v-if="userStore.isLogin" :src="userStore.user.avatar_url" alt="Your avatar" class="user-avatar">
      <div v-else class="anonymous-avatar">游客</div>
      <div class="comment-input-wrapper">
        <div v-if="!userStore.isLogin" class="login-prompt">请先登录后发表评论</div>
        <textarea 
          v-else
          v-model="commentContent"
          placeholder="写下你的评论..."
          class="comment-textarea"
          @keyup.enter.ctrl="submitComment"
        ></textarea>
        <div class="comment-actions">
          <span class="ctrl-tip">Ctrl+Enter 快速发送</span>
          <button 
            class="submit-btn"
            @click="submitComment"
            :disabled="!userStore.isLogin || !commentContent.trim()"
          >
            发表评论
          </button>
        </div>
      </div>
    </div>

    <!-- 评论列表 -->
    <div class="comment-list">
      <h3 class="comment-title">评论列表 ({{ totalComments }})</h3>
      <div v-if="loading" class="loading">加载中...</div>
      <div v-else-if="comments.length === 0" class="no-comments">暂无评论，来发表第一条评论吧！</div>
      <div v-else>
        <CommentItem 
          v-for="comment in comments" 
          :key="comment.commentId"
          :comment="comment"
          :module="module"
          :resourceId="resourceId"
          @comment-added="handleCommentAdded"
          @comment-deleted="handleCommentDeleted"
          @like-updated="handleLikeUpdated"
        />
      </div>
      
      <!-- 分页 -->
      <div v-if="comments.length > 0" class="pagination">
        <button 
          @click="prevPage" 
          :disabled="currentPage <= 1"
          class="page-btn"
        >
          上一页
        </button>
        <span class="page-info">第 {{ currentPage }} 页</span>
        <button 
          @click="nextPage" 
          :disabled="comments.length < pageSize"
          class="page-btn"
        >
          下一页
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, computed } from 'vue';
import { useUserStore } from '@/stores/user';
import { CommentService } from '@/services/commentService';
import { Comment, CreateCommentRequest, GetCommentRequest } from '@/types/comment';
import CommentItem from './CommentItem.vue';

// Props
const props = defineProps<{
  uid: number;
  count: number;
}>();

// Store
const userStore = useUserStore();

// 状态
const comments = ref<Comment[]>([]);
const commentContent = ref('');
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(20); // 与用户提供的样例一致
const maxDepth = ref(3);
const sortType = ref<'LIKE_COUNT_DESC' | 'CREATE_TIME_DESC'>('LIKE_COUNT_DESC'); // 默认按点赞数降序

// 排序类型映射（字符串到整数）
const sortTypeMap = {
  'LIKE_COUNT_DESC': 1,
  'CREATE_TIME_DESC': 0
};

// 常量 - 根据用户提供的样例修改
const module = 2; // 用户指定的模块ID
const resourceId = 'video123'; // 用户指定的资源ID

// 计算属性
const totalComments = computed(() => props.count || comments.value.length);

// Mock数据
const mockComments: Comment[] = [
  {
    commentId: 1,
    module: 1,
    resourceId: '1',
    userId: '1001',
    username: '张三',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user1',
    content: '这是一条很棒的评论！我完全同意你的观点。',
    createTime: new Date(Date.now() - 3600000).toISOString(),
    updateTime: new Date(Date.now() - 3600000).toISOString(),
    likeCount: 15,
    dislikeCount: 2,
    level: 0,
    parentCommentId: 0,
    rootCommentId: 0,
    isLiked: false,
    isDisliked: false,
    replies: [
      {
        commentId: 2,
        module: 1,
        resourceId: '1',
        userId: '1002',
        username: '李四',
        avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user2',
        content: '感谢你的支持！我也觉得这个观点很有价值。',
        createTime: new Date(Date.now() - 1800000).toISOString(),
        updateTime: new Date(Date.now() - 1800000).toISOString(),
        likeCount: 8,
        dislikeCount: 0,
        level: 1,
        parentCommentId: 1,
        rootCommentId: 1,
        isLiked: false,
        isDisliked: false,
        replies: []
      }
    ]
  },
  {
    commentId: 3,
    module: 1,
    resourceId: '1',
    userId: '1003',
    username: '王五',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user3',
    content: '我有不同的看法，我认为还有其他角度可以考虑。',
    createTime: new Date(Date.now() - 7200000).toISOString(),
    updateTime: new Date(Date.now() - 7200000).toISOString(),
    likeCount: 10,
    dislikeCount: 5,
    level: 0,
    parentCommentId: 0,
    rootCommentId: 0,
    isLiked: false,
    isDisliked: false,
    replies: []
  },
  {
    commentId: 4,
    module: 1,
    resourceId: '1',
    userId: '1004',
    username: '赵六',
    avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=user4',
    content: '非常感谢分享！这对我很有帮助。',
    createTime: new Date(Date.now() - 10800000).toISOString(),
    updateTime: new Date(Date.now() - 10800000).toISOString(),
    likeCount: 20,
    dislikeCount: 0,
    level: 0,
    parentCommentId: 0,
    rootCommentId: 0,
    isLiked: false,
    isDisliked: false,
    replies: []
  }
];

// 方法
const loadComments = async () => {
  loading.value = true;
  try {
    const request: GetCommentRequest = {
      module,
      resourceId,
      maxDepth: maxDepth.value,
      page: currentPage.value,
      pageSize: pageSize.value,
      sortType: sortTypeMap[sortType.value] // 转换为整数类型
    };
    const response = await CommentService.getComments(request);
    comments.value = response.comments;
  } catch (error) {
    console.error('Failed to load comments:', error);
    // 在API请求失败时使用mock数据
    comments.value = mockComments;
  } finally {
    loading.value = false;
  }
};

const submitComment = async () => {
  if (!userStore.isLogin || !commentContent.value.trim()) return;

  try {
    const request: CreateCommentRequest = {
      module,
      resourceId,
      userId: userStore.user.uid.toString(),
      username: userStore.user.nickname,
      avatar: userStore.user.avatar_url,
      content: commentContent.value.trim(),
      parentCommentId: 0,
      level: 0,
      rootCommentId: 0
    };
    const newComment = await CommentService.createComment(request);
    
    // 清空输入框
    commentContent.value = '';
    
    // 重新加载评论列表
    await loadComments();
    
    // 触发父组件的事件
    emit('comment-added');
  } catch (error) {
    console.error('Failed to submit comment:', error);
  }
};

const prevPage = () => {
  if (currentPage.value > 1) {
    currentPage.value--;
    loadComments();
  }
};

const nextPage = () => {
  currentPage.value++;
  loadComments();
};

const handleCommentAdded = async () => {
  await loadComments();
  emit('comment-added');
};

const handleCommentDeleted = async () => {
  await loadComments();
  emit('comment-deleted');
};

const handleLikeUpdated = (commentId: number, newLikeCount: number) => {
  // 找到对应的评论并更新点赞数
  const findAndUpdateComment = (commentList: Comment[]) => {
    for (const comment of commentList) {
      if (comment.commentId === commentId) {
        comment.likeCount = newLikeCount;
        return true;
      }
      if (comment.replyComments && comment.replyComments.length > 0) {
        const found = findAndUpdateComment(comment.replyComments);
        if (found) return true;
      }
    }
    return false;
  };
  
  findAndUpdateComment(comments.value);
};

// Emits
const emit = defineEmits(['comment-added', 'comment-deleted']);

// 生命周期
onMounted(() => {
  loadComments();
});
</script>

<style scoped>
.comment-container {
  max-width: 800px;
  margin: 0 auto;
  padding: 20px;
}

.comment-input-section {
  display: flex;
  gap: 12px;
  margin-bottom: 30px;
}

.user-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  object-fit: cover;
}

.anonymous-avatar {
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background-color: #e0e0e0;
  display: flex;
  align-items: center;
  justify-content: center;
  color: #666;
  font-size: 14px;
}

.comment-input-wrapper {
  flex: 1;
}

.login-prompt {
  padding: 20px;
  background-color: #f5f5f5;
  border-radius: 8px;
  color: #666;
  text-align: center;
}

.comment-textarea {
  width: 100%;
  min-height: 100px;
  padding: 12px;
  border: 1px solid #ddd;
  border-radius: 8px;
  resize: vertical;
  font-size: 14px;
  line-height: 1.5;
}

.comment-textarea:focus {
  outline: none;
  border-color: #4285f4;
}

.comment-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 8px;
}

.ctrl-tip {
  font-size: 12px;
  color: #999;
}

.submit-btn {
  padding: 8px 20px;
  background-color: #4285f4;
  color: white;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.submit-btn:hover:not(:disabled) {
  background-color: #3367d6;
}

.submit-btn:disabled {
  background-color: #ccc;
  cursor: not-allowed;
}

.comment-list {
  margin-top: 20px;
}

.comment-title {
  font-size: 18px;
  font-weight: 600;
  margin-bottom: 20px;
}

.loading, .no-comments {
  padding: 40px 0;
  text-align: center;
  color: #999;
}

.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  margin-top: 30px;
  padding-top: 20px;
  border-top: 1px solid #eee;
}

.page-btn {
  padding: 6px 16px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
}

.page-btn:hover:not(:disabled) {
  border-color: #4285f4;
  color: #4285f4;
}

.page-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.page-info {
  color: #666;
}
</style>