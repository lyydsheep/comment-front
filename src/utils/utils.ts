// 处理大于1万的数字
export const handleNum = (number: number): string => {
    if (number >= 10000) {
        return (number / 10000).toFixed(1) + '万';
    }
    return number.toString();
};

// 计算用户等级
export const handleLevel = (exp: number): number => {
    // 简单的等级计算逻辑，可以根据实际需求调整
    return Math.floor(exp / 1000) + 1;
};

// 处理评论的时间
export const handleDateTime3 = (date: Date | string): string => {
    const d = new Date(date);
    const now = new Date();
    const diff = now.getTime() - d.getTime();
    const minutes = Math.floor(diff / (1000 * 60));
    const hours = Math.floor(diff / (1000 * 60 * 60));
    const days = Math.floor(diff / (1000 * 60 * 60 * 24));
    
    if (minutes < 1) {
        return '刚刚';
    } else if (minutes < 60) {
        return `${minutes}分钟前`;
    } else if (hours < 24) {
        return `${hours}小时前`;
    } else if (days < 30) {
        return `${days}天前`;
    } else {
        return d.toLocaleDateString();
    }
};

// 渲染评论中的表情包
export const emojiText = (text: string): string => {
    // 简单的表情处理逻辑，可以根据实际需求调整
    return text.replace(/\[([^\]]+)\]/g, (match, p1) => {
        // 这里可以替换为实际的表情图片
        return `[${p1}]`;
    });
};

// 时间格式化函数，用于评论时间显示
export const formatTime = (date: Date | string): string => {
    return handleDateTime3(date);
};