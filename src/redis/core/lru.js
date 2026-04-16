class Node {
  constructor(key, value) {
    this.key = key;
    this.value = value;
    this.prev = null;
    this.next = null;
  }
}

class LRUCache {
  constructor(limit = 5) {
    this.limit = limit;
    this.map = new Map();
    this.head = null;
    this.tail = null;
  }

  addToFront(node) {
    node.next = this.head;
    node.prev = null;

    if (this.head) this.head.prev = node;
    this.head = node;

    if (!this.tail) this.tail = node;
  }

  removeNode(node) {
    if (node.prev) node.prev.next = node.next;
    else this.head = node.next;

    if (node.next) node.next.prev = node.prev;
    else this.tail = node.prev;
  }

  moveToFront(node) {
    this.removeNode(node);
    this.addToFront(node);
  }

  get(key) {
    if (!this.map.has(key)) return null;

    const node = this.map.get(key);
    this.moveToFront(node);

    return node.value;
  }

  set(key, value) {
    if (this.map.has(key)) {
      const node = this.map.get(key);
      node.value = value;
      this.moveToFront(node);
    } else {
      const newNode = new Node(key, value);

      if (this.map.size >= this.limit) {
        this.map.delete(this.tail.key);
        this.removeNode(this.tail);
      }

      this.addToFront(newNode);
      this.map.set(key, newNode);
    }
  }
}

module.exports = LRUCache;
