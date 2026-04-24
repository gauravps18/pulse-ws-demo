export class RingBuffer<T> {
  readonly capacity: number;
  private buffer: (T | undefined)[];
  private head = 0;
  private _size = 0;

  constructor(capacity: number) {
    this.capacity = capacity;
    this.buffer = new Array<T | undefined>(capacity);
  }

  push(item: T): void {
    this.buffer[this.head] = item;
    this.head = (this.head + 1) % this.capacity;
    if (this._size < this.capacity) this._size++;
  }

  toArray(): T[] {
    if (this._size === 0) return [];
    if (this._size < this.capacity) {
      return this.buffer.slice(0, this._size) as T[];
    }
    const tail = this.head;
    return [
      ...(this.buffer.slice(tail) as T[]),
      ...(this.buffer.slice(0, tail) as T[]),
    ];
  }

  get size(): number {
    return this._size;
  }

  clear(): void {
    this.head = 0;
    this._size = 0;
    this.buffer = new Array<T | undefined>(this.capacity);
  }
}
