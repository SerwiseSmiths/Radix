import { createClient, SupabaseClient, RealtimeChannel } from '@supabase/supabase-js';
import { getSupabaseUrl, getSupabaseAnonKey } from '../config/env.config';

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
    private supabase: SupabaseClient | null = null;
    private userChannel: RealtimeChannel | null = null;
    private adminChannel: RealtimeChannel | null = null;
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

    isConnected(): boolean { return !!this.supabase; }

    on(event: string, callback: EventCallback): () => void {
        if (!this._listeners.has(event)) this._listeners.set(event, new Set());
        this._listeners.get(event)!.add(callback);

        const pending = this._queue.get(event) ?? [];
        this._queue.delete(event);
        pending.forEach(d => callback(d));

        return () => {
            this._listeners.get(event)?.delete(callback);
        };
    }

    init(userId: string) {
        if (!this.supabase) {
            this.supabase = createClient(getSupabaseUrl(), getSupabaseAnonKey());
        }

        this.disconnect();
        this.userId = userId;

        // 1. User Channel for events
        this.userChannel = this.supabase.channel(`user:${userId}`);
        
        SOCKET_EVENTS.forEach(event => {
            this.userChannel?.on('broadcast', { event }, ({ payload }) => {
                console.log(`📡 [${event}]:`, payload);
                this._dispatch(event, payload);
            });
        });

        this.userChannel.subscribe();

        // 2. Admin Channel for Auth
        this.adminChannel = this.supabase.channel('admin:actions');
        this.adminChannel.subscribe((status) => {
            if (status === 'SUBSCRIBED') {
                this.adminChannel?.send({
                    type: 'broadcast',
                    event: 'auth',
                    payload: { userId }
                });
            }
        });
    }

    reconnectIfNeeded() {
        if (!this.userId) return;
        this.init(this.userId);
    }

    disconnect() {
        this.userChannel?.unsubscribe();
        this.adminChannel?.unsubscribe();
        this.supabase?.removeAllChannels();
        this.userId = null;
        this._queue.clear();
    }

    simulateComplaintCreated(data: any) {
        this._dispatch('complaint:created', data);
    }
}

export default new SocketService();
