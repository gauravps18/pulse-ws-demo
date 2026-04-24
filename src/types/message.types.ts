export type MessageDirection = 'sent' | 'received';
export type MessageStatus = 'pending' | 'delivered' | 'failed';

export interface Message {
  id: string;
  tempId?: string;
  content: string;
  direction: MessageDirection;
  status: MessageStatus;
  timestamp: number;
}
