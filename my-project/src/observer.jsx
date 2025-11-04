export const observable = {};
export const observer = {
  events: {},

  subscribe(event, fn) {
    if (!this.events[event]) this.events[event] = [];
    this.events[event].push(fn);
  },

  unsubscribe(event, fn) {
    if (!this.events[event]) return;
    this.events[event] = this.events[event].filter((f) => f !== fn);
  },

  notify(event, data) {
    if (!this.events[event]) return;
    this.events[event].forEach((fn) => fn(data));
  }
};
