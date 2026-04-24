export class MessageQueue {
  private readonly maxSize: number;
  private queue: string[] = [];

  constructor(maxSize = 100) {
    this.maxSize = maxSize;
  }

  enqueue(payload: string): void {
    if (this.queue.length >= this.maxSize) {
      this.queue.shift();
    }
    this.queue.push(payload);
  }

  flush(sendFn: (payload: string) => void): void {
    const items = this.queue.splice(0);
    for (const item of items) {
      sendFn(item);
    }
  }

  get size(): number {
    return this.queue.length;
  }

  clear(): void {
    this.queue = [];
  }
}
