import { defineStore } from 'pinia';

export const useUserStore = defineStore('user', {
  state: () => ({
    user: {
      uid: 0,
      nickname: '',
      avatar_url: '',
      auth: 0,
      exp: 0
    },
    isLogin: false,
    likeComment: [] as number[],
    dislikeComment: [] as number[]
  }),
  
  actions: {
    updateUser(user: { uid: number; nickname: string; avatar_url: string; auth: number; exp: number }) {
      this.user = user;
      this.isLogin = true;
    },
    
    logout() {
      this.user = {
        uid: 0,
        nickname: '',
        avatar_url: '',
        auth: 0,
        exp: 0
      };
      this.isLogin = false;
      this.likeComment = [];
      this.dislikeComment = [];
    },
    
    updateLikeComment(likeList: number[]) {
      this.likeComment = likeList;
    },
    
    updateDislikeComment(dislikeList: number[]) {
      this.dislikeComment = dislikeList;
    }
  }
});