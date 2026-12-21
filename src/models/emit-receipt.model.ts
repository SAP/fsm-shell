import { EventType } from '../ShellEvents';

export interface EmitReceipt {
  traceId: string;
  eventType: EventType;
  sendTimestamp: Date;
}
