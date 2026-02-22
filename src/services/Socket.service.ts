import { io, Socket } from 'socket.io-client';

class SocketService {
    private _socket: Socket | null = null;
    private userId: string | null = null;
    private onComplaintCreated: ((data: any) => void) | null = null;
    private onComplaintStageChanged: ((data: any) => void) | null = null;
    private onComplaintUpdated: ((data: any) => void) | null = null;
    private onQuoteAdded: ((data: any) => void) | null = null;
    private onPaymentDone: ((data: any) => void) | null = null;
    private onComplaintCompleted: ((data: any) => void) | null = null;
    private onComplaintRejected: ((data: any) => void) | null = null;
    private onProviderAssigned: ((data: any) => void) | null = null;
    private onComplaintAssigned: ((data: any) => void) | null = null;

    get socket() {
        return this._socket;
    }

    isConnected(): boolean {
        return !!this._socket?.connected;
    }

    init(userId: string) {
        this.userId = userId;
        // Use the same base URL as api.config (without /api/v2)
        this._socket = io('https://smiths-e55s.onrender.com/');
        // this._socket = io('http://10.29.15.6:3000/');
        
        this._socket.on('connect', () => {
            console.log('🟢 Connected to socket server');
            this._socket?.emit('auth', userId);
        });

        this._socket.on('disconnect', () => {
            console.log('🔴 Disconnected from socket server');
        });

        // Complaint events
        this._socket.on('complaint:created', (data: any) => {
            console.log('📋 Complaint created:', data);
            this.onComplaintCreated?.(data);
        });

        this._socket.on('complaint:provider_assigned', (data: any) => {
            console.log('👨‍🔧 Provider assigned:', data);
            this.onProviderAssigned?.(data);
        });

        this._socket.on('complaint:assigned', (data: any) => {
            console.log('📋 Complaint assigned (accept/reject):', data);
            this.onComplaintAssigned?.(data);
        });

        this._socket.on('complaint:quote_added', (data: any) => {
            console.log('💰 Quote added to complaint:', data);
            this.onQuoteAdded?.(data);
        });

        this._socket.on('complaint:stage_changed', (data: any) => {
            console.log('🔄 Complaint stage changed:', data);
            this.onComplaintStageChanged?.(data);
        });

        this._socket.on('complaint:payment_done', (data: any) => {
            console.log('💳 Payment done:', data);
            this.onPaymentDone?.(data);
        });

        this._socket.on('complaint:updated', (data: any) => {
            console.log('✏️ Complaint updated:', data);
            this.onComplaintUpdated?.(data);
        });

        this._socket.on('complaint:completed', (data: any) => {
            console.log('✅ Complaint completed:', data);
            this.onComplaintCompleted?.(data);
        });

        this._socket.on('complaint:rejected', (data: any) => {
            console.log('❌ Complaint rejected:', data);
            this.onComplaintRejected?.(data);
        });
    }

    // Event listener setters
    setOnComplaintCreated(callback: (data: any) => void) {
        this.onComplaintCreated = callback;
    }

    setOnComplaintStageChanged(callback: (data: any) => void) {
        this.onComplaintStageChanged = callback;
    }

    setOnComplaintUpdated(callback: (data: any) => void) {
        this.onComplaintUpdated = callback;
    }

    setOnQuoteAdded(callback: (data: any) => void) {
        this.onQuoteAdded = callback;
    }

    setOnPaymentDone(callback: (data: any) => void) {
        this.onPaymentDone = callback;
    }

    setOnComplaintCompleted(callback: (data: any) => void) {
        this.onComplaintCompleted = callback;
    }

    setOnComplaintRejected(callback: (data: any) => void) {
        this.onComplaintRejected = callback;
    }

    setOnProviderAssigned(callback: (data: any) => void) {
        this.onProviderAssigned = callback;
    }

    setOnComplaintAssigned(callback: (data: any) => void) {
        this.onComplaintAssigned = callback;
    }

    /**
     * Simulate receiving a complaint:created event locally (for testing).
     * This invokes the registered callback directly without going to the server.
     */
    simulateComplaintCreated(data: any) {
        this.onComplaintCreated?.(data);
    }

    disconnect() {
        this._socket?.disconnect();
        this._socket = null;
    }

    /**
     * Reconnect after app foreground or network restore.
     * Disconnects existing socket (if any) then inits a fresh connection.
     */
    reconnect(userId: string) {
        this.userId = userId;
        if (!this.userId) return;
        this.disconnect();
        this.init(this.userId);
    }
}

export default new SocketService();
