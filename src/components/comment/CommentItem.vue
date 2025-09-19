<template>
  <div class="comment-item" :style="{ paddingLeft: `${comment.level * 40}px` }">
    <!-- 评论头部 -->
    <div class="comment-header">
      <img :src="comment.avatar" alt="User avatar" class="comment-avatar">
      <div class="comment-author-info">
        <span class="comment-author">{{ comment.username }}</span>
        <span class="comment-time">{{ formatTime(comment.createTime) }}</span>
        <span v-if="isOwnComment" class="own-comment-badge">我的</span>
      </div>
      
      <!-- 操作按钮 -->
      <div class="comment-actions">
        <button 
          class="action-btn like-btn"
          :class="{ 'liked': isLiked }"
          @click="handleLike"
          :disabled="!userStore.isLogin"
        >
          <span class="like-icon">👍</span>
          <span class="like-count">{{ comment.likeCount }}</span>
        </button>
        <button 
          class="action-btn reply-btn"
          @click="toggleReplyInput"
          :disabled="!userStore.isLogin"
        >
          回复
        </button>
        <button 
          v-if="isOwnComment"
          class="action-btn delete-btn"
          @click="handleDelete"
        >
          删除
        </button>
      </div>
    </div>

    <!-- 评论内容 -->
    <div class="comment-content">
      {{ comment.content }}
    </div>

    <!-- 回复输入框 -->
    <div v-if="showReplyInput" class="reply-input-section">
      <textarea 
        v-model="replyContent"
        placeholder="回复 @{{ comment.username }}..."
        class="reply-textarea"
        @keyup.enter.ctrl="submitReply"
      ></textarea>
      <div class="reply-actions">
        <span class="ctrl-tip">Ctrl+Enter 快速发送</span>
        <div class="reply-buttons">
          <button 
            class="cancel-btn"
            @click="cancelReply"
          >
            取消
          </button>
          <button 
            class="submit-btn"
            @click="submitReply"
            :disabled="!replyContent.trim()"
          >
            回复
          </button>
        </div>
      </div>
    </div>

    <!-- 回复列表 -->
    <div v-if="comment.replyComments && comment.replyComments.length > 0" class="reply-list">
      <CommentItem 
        v-for="reply in comment.replyComments" 
        :key="reply.commentId"
        :comment="reply"
        :module="props.module"
        :resourceId="props.resourceId"
        @comment-added="handleReplyAdded"
        @comment-deleted="handleReplyDeleted"
        @like-updated="handleLikeUpdated"
      />
    </div>

    <!-- 查看更多回复按钮 -->
    <div v-if="comment.replyComments && comment.replyComments.length > 0 && comment.replyCount > comment.replyComments.length" class="more-replies">
      <button class="more-replies-btn" @click="loadMoreReplies">
        查看全部 {{ comment.replyCount }} 条回复
      </button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useUserStore } from '@/stores/user';
import { CommentService } from '@/services/commentService';
import { Comment, CreateCommentRequest, DeleteCommentRequest } from '@/types/comment';
import { formatTime } from '@/utils/utils';

// Props
const props = defineProps<{
  comment: Comment;
  module: number;
  resourceId: string;
}>();

// Store
const userStore = useUserStore();

// 状态
const showReplyInput = ref(false);
const replyContent = ref('');
const loading = ref(false);

// 计算属性
const isOwnComment = computed(() => {
  return userStore.isLogin && props.comment.userId === userStore.user.uid.toString();
});

const isLiked = computed(() => {
  return userStore.likeComment.includes(props.comment.commentId);
});

// 方法
const toggleReplyInput = () => {
  showReplyInput.value = !showReplyInput.value;
  if (!showReplyInput.value) {
    replyContent.value = '';
  }
};

const cancelReply = () => {
  showReplyInput.value = false;
  replyContent.value = '';
};

const submitReply = async () => {
  if (!replyContent.value.trim()) return;

  try {
    const request: CreateCommentRequest = {
      module: props.module,
      resourceId: props.resourceId,
      userId: userStore.user.uid.toString(),
      username: userStore.user.nickname,
      avatar: userStore.user.avatar_url,
      content: replyContent.value.trim(),
      parentCommentId: props.comment.commentId,
      level: props.comment.level + 1,
      rootCommentId: props.comment.level === 0 ? props.comment.commentId : props.comment.rootCommentId || props.comment.commentId
    };
    await CommentService.createComment(request);
    
    // 清空输入框并隐藏
    replyContent.value = '';
    showReplyInput.value = false;
    
    // 触发事件
    emit('comment-added');
  } catch (error) {
    console.error('Failed to submit reply:', error);
  }
};

const handleLike = async () => {
  if (!userStore.isLogin) {
    // 提示登录
    alert('请先登录');
    return;
  }

  // 这里简化处理，实际应该调用点赞API
  if (isLiked.value) {
    // 取消点赞
    const newLikeCount = Math.max(0, props.comment.likeCount - 1);
    emit('like-updated', props.comment.commentId, newLikeCount);
    // 实际项目中应该更新userStore中的likeComment列表
  } else {
    // 点赞
    const newLikeCount = props.comment.likeCount + 1;
    emit('like-updated', props.comment.commentId, newLikeCount);
    // 实际项目中应该更新userStore中的likeComment列表
  }
};

const handleDelete = async () => {
  if (confirm('确定要删除这条评论吗？')) {
    try {
      const request: DeleteCommentRequest = {
        module: props.module,
        resourceId: props.resourceId,
        commentId: props.comment.commentId,
        userId: userStore.user.uid.toString()
      };
      await CommentService.deleteComment(request);
      emit('comment-deleted');
    } catch (error) {
      console.error('Failed to delete comment:', error);
      alert('删除失败，请重试');
    }
  }
};

const loadMoreReplies = async () => {
  // 这里简化处理，实际应该调用加载更多回复的API
  console.log('加载更多回复:', props.comment.commentId);
};

const handleReplyAdded = () => {
  emit('comment-added');
};

const handleReplyDeleted = () => {
  emit('comment-deleted');
};

const handleLikeUpdated = (commentId: number, newLikeCount: number) => {
  emit('like-updated', commentId, newLikeCount);
};

// Emits
const emit = defineEmits(['comment-added', 'comment-deleted', 'like-updated']);
</script>

<style scoped>
.comment-item {
  margin-bottom: 20px;
  animation: fadeIn 0.3s ease-in;
}

@keyframes fadeIn {
  from {
    opacity: 0;
    transform: translateY(10px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

.comment-header {
  display: flex;
  align-items: flex-start;
  gap: 10px;
}

.comment-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex-shrink: 0;
}

.comment-author-info {
  flex: 1;
}

.comment-author {
  font-weight: 600;
  color: #333;
  margin-right: 10px;
}

.comment-time {
  font-size: 12px;
  color: #999;
  margin-right: 10px;
}

.own-comment-badge {
  font-size: 12px;
  color: #4285f4;
  background-color: #e8f0fe;
  padding: 2px 6px;
  border-radius: 4px;
}

.comment-actions {
  display: flex;
  gap: 15px;
}

.action-btn {
  background: none;
  border: none;
  color: #666;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 8px;
  border-radius: 4px;
}

.action-btn:hover:not(:disabled) {
  background-color: #f5f5f5;
}

.action-btn:disabled {
  color: #ccc;
  cursor: not-allowed;
}

.like-btn {
  display: flex;
  align-items: center;
  gap: 4px;
}

.like-btn.liked {
  color: #e91e63;
}

.like-icon {
  font-size: 16px;
}

.comment-content {
  margin-top: 8px;
  color: #333;
  line-height: 1.6;
  word-wrap: break-word;
}

.reply-input-section {
  margin-top: 15px;
  padding: 15px;
  background-color: #f9f9f9;
  border-radius: 8px;
}

.reply-textarea {
  width: 100%;
  min-height: 80px;
  padding: 10px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  font-size: 14px;
  line-height: 1.5;
}

.reply-textarea:focus {
  outline: none;
  border-color: #4285f4;
}

.reply-actions {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-top: 10px;
}

.reply-buttons {
  display: flex;
  gap: 10px;
}

.cancel-btn {
  padding: 6px 16px;
  background-color: white;
  border: 1px solid #ddd;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
}

.cancel-btn:hover {
  border-color: #999;
}

.submit-btn {
  padding: 6px 16px;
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

.reply-list {
  margin-top: 15px;
}

.more-replies {
  margin-top: 10px;
  text-align: left;
}

.more-replies-btn {
  background: none;
  border: none;
  color: #4285f4;
  font-size: 14px;
  cursor: pointer;
  padding: 4px 8px;
}

.more-replies-btn:hover {
  background-color: #e8f0fe;
  border-radius: 4px;
}

.delete-btn {
  color: #f44336;
}

.delete-btn:hover {
  background-color: #ffebee !important;
}
</style>