
import type { DataMessage } from "./types";
import { ConnectionService } from "./ConnectionService";
import { postToastNotification } from "../components/Notifications/ToastNotificationCenter";

export class BluetoothService implements ConnectionService {

    private static readonly SERVICE_UUID =
        "6e400001-b5a3-f393-e0a9-e50e24dcca9e";

    private static readonly TX_UUID =
        "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

    private static readonly START_FLAG = 0x80;
    private static readonly END_FLAG = 0x40;
    private static readonly SEQUENCE_MASK = 0x3F;

    private static readonly MAX_MESSAGE_SIZE = 64 * 1024;

    private device: BluetoothDevice | null = null;

    private characteristic: BluetoothRemoteGATTCharacteristic | null = null;

    private listeners: Array<(data: DataMessage) => void> = [];

    private statusListeners = new Set<(connected: boolean) => void>();

    private messageBuffer: number[] = [];
    private expectedSequence = 0;
    private receivingMessage = false;
    private connecting = false;
    private connected = false;

    private readonly decoder = new TextDecoder("utf-8", {
        fatal: true
    });

    private notifyConnectionChange(connected: boolean): void {
        if (this.connected === connected) {
            return;
        }

        this.connected = connected;

        this.statusListeners.forEach(listener => {
            listener(connected);
        });
    }

    onConnectionChange(
        listener: (connected: boolean) => void
    ): () => void {

        this.statusListeners.add(listener);

        return () => {
            this.statusListeners.delete(listener);
        };
    }

    async connect(): Promise<void> {

        if (this.connecting || this.connected) {
            return;
        }

        this.connecting = true;

        try {

            if (!navigator.bluetooth) {
                throw new Error("Web Bluetooth is not supported.");
            }

            this.device = await navigator.bluetooth.requestDevice({
                filters: [
                    {
                        services: [BluetoothService.SERVICE_UUID]
                    }
                ]
            });

            this.device.addEventListener(
                "gattserverdisconnected",
                this.handleDisconnect
            );

            const server = await this.device.gatt?.connect();

            if (!server) {
                throw new Error("Could not connect to GATT server.");
            }

            const service = await server.getPrimaryService(
                BluetoothService.SERVICE_UUID
            );

            this.characteristic = await service.getCharacteristic(
                BluetoothService.TX_UUID
            );

            this.characteristic.addEventListener(
                "characteristicvaluechanged",
                this.handleNotification
            );

            await this.characteristic.startNotifications();

            if (!this.device?.gatt?.connected) {
                throw new Error("Bluetooth connection lost.");
            }

            console.log("Bluetooth connected");

            this.notifyConnectionChange(true);

            postToastNotification({
                type: "success",
                message: "Connected successfully via Bluetooth!",
                duration: 3000,
                title: "Connected",
                id: "connection-success",
            });

        } catch (error) {

            console.error("Bluetooth connection error:", error);

            this.disconnect();

        } finally {

            this.connecting = false;
        }
    }

    private handleNotification = (event: Event): void => {

        const characteristic =
            event.target as BluetoothRemoteGATTCharacteristic;

        const value = characteristic.value;

        if (!value || value.byteLength < 3 || value.byteLength > 20) {
            this.resetBuffer();
            return;
        }

        const header = value.getUint8(0);

        const isStart =
            (header & BluetoothService.START_FLAG) !== 0;

        const isEnd =
            (header & BluetoothService.END_FLAG) !== 0;

        const sequence =
            ((header & BluetoothService.SEQUENCE_MASK) << 8)
            | value.getUint8(1);

        // Start of a new message
        if (isStart) {

            this.resetBuffer();

            if (sequence !== 0) {
                return;
            }

            this.receivingMessage = true;
        }

        // Ignore packets without a valid start
        if (!this.receivingMessage) {
            return;
        }

        // Detect missing or incorrect packets
        if (sequence !== this.expectedSequence) {

            console.warn(
                "Invalid BLE sequence:",
                "Expected:", this.expectedSequence,
                "Received:", sequence
            );

            this.resetBuffer();
            return;
        }

        // Append payload without the two header bytes
        for (let i = 2; i < value.byteLength; i++) {
            this.messageBuffer.push(value.getUint8(i));
        }

        this.expectedSequence++;

        // Prevent oversized messages
        if (
            this.messageBuffer.length >
            BluetoothService.MAX_MESSAGE_SIZE
        ) {
            console.error("BLE message too large");
            this.resetBuffer();
            return;
        }

        // Complete message received
        if (isEnd) {

            const bytes = new Uint8Array(this.messageBuffer);

            this.resetBuffer();

            let data: DataMessage;

            try {

                const message = this.decoder.decode(bytes);

                data = JSON.parse(message) as DataMessage;

            } catch (error) {

                console.error("Invalid BLE message:", error);
                return;
            }

            console.log("Received:", data);

            this.listeners.forEach(listener => {
                listener(data);
            });
        }
    };

    private resetBuffer(): void {

        this.messageBuffer = [];
        this.expectedSequence = 0;
        this.receivingMessage = false;
    }

    private handleDisconnect = (): void => {

        console.log("Bluetooth disconnected");

        this.disconnect();
    };

    subscribe(
        listener: (data: DataMessage) => void
    ): () => void {

        this.listeners.push(listener);

        return () => {

            this.listeners = this.listeners.filter(
                currentListener => currentListener !== listener
            );
        };
    }

    disconnect(): void {

        this.characteristic?.removeEventListener(
            "characteristicvaluechanged",
            this.handleNotification
        );

        this.device?.removeEventListener(
            "gattserverdisconnected",
            this.handleDisconnect
        );

        if (this.device?.gatt?.connected) {
            this.device.gatt.disconnect();
        }

        this.characteristic = null;
        this.device = null;

        this.resetBuffer();

        this.notifyConnectionChange(false);
    }
}
