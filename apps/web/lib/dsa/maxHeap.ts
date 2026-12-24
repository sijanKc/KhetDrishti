interface HeapEntry<T> {
  value: T;
  priority: number;
  sequence: number;
}

// insert/extractMax are O(log n); peek is O(1).
export class MaxHeap<T> {
  private readonly entries: HeapEntry<T>[] = [];
  private nextSequence = 0;

  constructor(private readonly getPriority: (value: T) => number) {}

  insert(value: T): void {
    this.entries.push({
      value,
      priority: this.getPriority(value),
      sequence: this.nextSequence++,
    });
    this.siftUp(this.entries.length - 1);
  }

  extractMax(): T | undefined {
    const root = this.entries[0];
    if (!root) {
      return undefined;
    }

    const last = this.entries.pop();
    if (this.entries.length > 0 && last) {
      this.entries[0] = last;
      this.siftDown(0);
    }
    return root.value;
  }

  peek(): T | undefined {
    return this.entries[0]?.value;
  }

  size(): number {
    return this.entries.length;
  }

  isEmpty(): boolean {
    return this.entries.length === 0;
  }

  private hasHigherPriority(left: HeapEntry<T>, right: HeapEntry<T>): boolean {
    return (
      left.priority > right.priority ||
      (left.priority === right.priority && left.sequence < right.sequence)
    );
  }

  private siftUp(index: number): void {
    let childIndex = index;
    while (childIndex > 0) {
      const parentIndex = Math.floor((childIndex - 1) / 2);
      const child = this.entries[childIndex];
      const parent = this.entries[parentIndex];
      if (!child || !parent || !this.hasHigherPriority(child, parent)) {
        return;
      }
      this.entries[childIndex] = parent;
      this.entries[parentIndex] = child;
      childIndex = parentIndex;
    }
  }

  private siftDown(index: number): void {
    let parentIndex = index;
    while (true) {
      const leftIndex = parentIndex * 2 + 1;
      const rightIndex = leftIndex + 1;
      let highestIndex = parentIndex;
      const parent = this.entries[parentIndex];
      const left = this.entries[leftIndex];
      const right = this.entries[rightIndex];

      if (left && parent && this.hasHigherPriority(left, parent)) {
        highestIndex = leftIndex;
      }
      const highest = this.entries[highestIndex];
      if (right && highest && this.hasHigherPriority(right, highest)) {
        highestIndex = rightIndex;
      }
      if (highestIndex === parentIndex) {
        return;
      }

      const currentParent = this.entries[parentIndex];
      const currentHighest = this.entries[highestIndex];
      if (!currentParent || !currentHighest) {
        return;
      }
      this.entries[parentIndex] = currentHighest;
      this.entries[highestIndex] = currentParent;
      parentIndex = highestIndex;
    }
  }
}
