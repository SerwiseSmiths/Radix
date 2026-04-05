import { io, Socket } from 'socket.io-client';
import { SOCKET_URL } from '../config/env.config';

type EventCallback = (data: any) => void;

const SOCKET_EVENTS = [
    'complaint:created',
    'complaint:provider_assigned',
    'complaint:assigned',
    'complaint:quote_added',
    'complaint:stage_changed',
    'complaint:payment_done',
    'complaint:updated',
    'complaint:completed',
    'complaint:rejected',
] as const;

class SocketService {
    private _socket: Socket | null = null;
    private userId: string | null = null;

    // Multiple listeners per event
    private _listeners: Map<string, Set<EventCallback>> = new Map();

    // Events queued before any listener was registered
    private _queue: Map<string, any[]> = new Map();

    private _enqueue(event: string, data: any) {
        if (!this._queue.has(event)) this._queue.set(event, []);
        this._queue.get(event)!.push(data);
    }

    private _dispatch(event: string, data: any) {
        const cbs = this._listeners.get(event);
        if (cbs && cbs.size > 0) {
            cbs.forEach(cb => cb(data));
        } else {
            this._enqueue(event, data);
        }
    }

    get socket() { return this._socket; }

    isConnected(): boolean { return !!this._socket?.connected; }

    /**
     * Subscribe to a socket event. Returns an unsubscribe function.
     * Multiple components can subscribe to the same event independently.
     */
    on(event: string, callback: EventCallback): () => void {
        if (!this._listeners.has(event)) this._listeners.set(event, new Set());
        this._listeners.get(event)!.add(callback);

        // Flush any events that arrived before this listener registered
        const pending = this._queue.get(event) ?? [];
        this._queue.delete(event);
        pending.forEach(d => callback(d));

        return () => {
            this._listeners.get(event)?.delete(callback);
        };
    }

    init(userId: string) {
        // Already connected for the same user — just re-auth
        if (this._socket?.connected && this.userId === userId) {
            this._socket.emit('auth', userId);
            return;
        }

        // Tear down any previous socket
        if (this._socket) {
            this._socket.removeAllListeners();
            this._socket.disconnect();
            this._socket = null;
        }

        this.userId = userId;

        this._socket = io(SOCKET_URL, {
            transports: ['websocket'],   // React Native cannot use polling
            reconnection: true,
            reconnectionAttempts: Infinity,
            reconnectionDelay: 1000,
            reconnectionDelayMax: 10000,
            timeout: 20000,
        });

        this._socket.on('connect', () => {
            console.log('🟢 Socket connected — authing userId:', this.userId);
            this._socket?.emit('auth', this.userId);
        });

        this._socket.on('disconnect', (reason) => {
            console.log('🔴 Socket disconnected:', reason);
            if (reason === 'io server disconnect') {
                this._socket?.connect();
            }
        });

        SOCKET_EVENTS.forEach(event => {
            this._socket!.on(event, (data: any) => {
                console.log(`📡 [${event}]:`, data);
                this._dispatch(event, data);
            });
        });
    }

    reconnectIfNeeded() {
        if (!this.userId) return;
        if (this._socket?.connected) {
            this._socket.emit('auth', this.userId);
        } else {
            this._socket?.connect();
        }
    }

    disconnect() {
        this.userId = null;
        this._socket?.disconnect();
        this._socket = null;
        this._queue.clear();
    }

    /** Simulate a complaint:created event locally (dev/testing). */
    simulateComplaintCreated(data: any) {
        this._dispatch('complaint:created', data);
    }
}

export default new SocketService();
