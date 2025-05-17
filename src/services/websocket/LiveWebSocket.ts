// 定义WebSocket消息类型
export interface ChatMessage {
    type: 'message'; // 统一为message类型
    user: string;
    message: string; // 使用message字段名
    time: string;
    showAsDanmu?: boolean; // 是否作为弹幕显示
}

// 观看人数消息
export interface ViewersMessage {
    type: 'viewers';
    count: number;
}

// 直播信息消息
export interface LiveInfoMessage {
    type: 'liveInfo';
    title: string;
    description: string;
    instructor: string;
    [key: string]: any; // 允许其他额外字段
}

// 直播状态消息
export interface LiveStatusMessage {
    type: 'liveStatus';
    isLive: boolean;
}

// 合并消息类型
export type WebSocketMessage = ChatMessage | ViewersMessage | LiveInfoMessage | LiveStatusMessage | string;

class LiveWebSocket {
    private ws: WebSocket | null = null;
    private url: string;
    private sid: string;
    private onMessageCallback: ((msg: WebSocketMessage) => void) | null = null;
    private onViewersCallback: ((count: number) => void) | null = null;
    private reconnectTimer: number | null = null;

    constructor(sid: string) {
        this.sid = sid;
        // 端口和协议请根据实际部署情况调整
        this.url = `ws://127.0.0.1:8803/websocket/${sid}`;
    }

    connect() {
        try {
            this.ws = new WebSocket(this.url);
            this.ws.onopen = () => {
                console.log('WebSocket 连接已建立');
                // 取消重连定时器
                if (this.reconnectTimer) {
                    clearTimeout(this.reconnectTimer);
                    this.reconnectTimer = null;
                }
            };
            this.ws.onmessage = (event) => {
                if (this.onMessageCallback) {
                    try {
                        // 尝试解析为JSON
                        const data = JSON.parse(event.data);

                        // 处理观看人数消息
                        if (data.type === 'viewers' && this.onViewersCallback) {
                            this.onViewersCallback(data.count);
                        }

                        this.onMessageCallback(data);
                    } catch (e) {
                        // 如果不是JSON，直接传递原始字符串
                        this.onMessageCallback(event.data);
                    }
                }
            };
            this.ws.onclose = () => {
                console.log('WebSocket 连接已关闭');
                // 尝试重连
                this.reconnect();
            };
            this.ws.onerror = (err) => {
                console.error('WebSocket 发生错误', err);
                // 发生错误时也尝试重连
                this.reconnect();
            };
        } catch (error) {
            console.error('WebSocket 连接创建失败', error);
            // 连接失败时尝试重连
            this.reconnect();
        }
    }

    // 简单的重连机制
    private reconnect() {
        // 如果已经有重连定时器，则不再创建
        if (this.reconnectTimer) return;
        
        // 5秒后尝试重连
        this.reconnectTimer = window.setTimeout(() => {
            console.log('尝试重新连接WebSocket...');
            this.connect();
        }, 5000);
    }

    send(msg: string | ChatMessage) {
        if (!this.ws || this.ws.readyState !== WebSocket.OPEN) {
            console.warn('WebSocket未连接，无法发送消息');
            return false;
        }
        
        try {
            // 如果传入的是对象，转为JSON字符串
            const message = typeof msg === 'string' ? msg : JSON.stringify(msg);
            this.ws.send(message);
            return true;
        } catch (error) {
            console.error('发送消息失败', error);
            return false;
        }
    }

    // 发送统一消息，可选是否显示为弹幕
    sendMessage(user: string, content: string, showAsDanmu: boolean = true) {
        const now = new Date();
        const timeStr = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;
        const msg: ChatMessage = {
            type: 'message',
            user,
            message: content, // 使用message字段名
            time: timeStr,
            showAsDanmu
        };
        return this.send(msg);
    }

    onMessage(cb: (msg: WebSocketMessage) => void) {
        this.onMessageCallback = cb;
    }

    onViewers(cb: (count: number) => void) {
        this.onViewersCallback = cb;
    }

    /**
     * 检查WebSocket是否处于已连接状态
     * @returns {boolean} WebSocket是否已连接并打开
     */
    isConnected(): boolean {
        return this.ws !== null && this.ws.readyState === WebSocket.OPEN;
    }

    close() {
        // 关闭重连定时器
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
        }
        
        if (this.ws) {
            this.ws.close();
            this.ws = null;
        }
    }
}

export default LiveWebSocket;