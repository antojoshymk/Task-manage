// In-memory mock database for development (when MongoDB is unavailable)
const users = {};
const tasks = {};
let userIdCounter = 1;
let taskIdCounter = 1;

class MockUser {
  constructor(data) {
    this._id = String(userIdCounter++);
    this.name = data.name;
    this.email = data.email;
    this.password = data.password;
    this.createdAt = new Date();
  }
  
  async save() { return this; }
  static async findOne(query) { 
    if (query.email) return users[query.email] || null;
    if (query._id) {
      for (let email in users) {
        if (users[email]._id === query._id) return users[email];
      }
    }
    return null;
  }
  static async findById(id) {
    for (let email in users) {
      if (users[email]._id === id) return users[email];
    }
    return null;
  }
  static create(data) { 
    const user = new MockUser(data);
    users[data.email] = user;
    return Promise.resolve(user);
  }
}

class MockTask {
  constructor(data) {
    this._id = String(taskIdCounter++);
    this.title = data.title;
    this.description = data.description || '';
    this.status = data.status || 'Pending';
    this.user = data.user;
    this.createdAt = new Date();
    this.updatedAt = new Date();
  }
  
  async save() {
    tasks[this._id] = this;
    return this;
  }
  
  static async create(data) {
    const task = new MockTask(data);
    tasks[task._id] = task;
    return task;
  }
  
  static async find(query) {
    const results = [];
    for (let id in tasks) {
      let match = true;
      if (query.user && String(tasks[id].user) !== String(query.user)) match = false;
      if (query.status && tasks[id].status !== query.status) match = false;
      if (query.title && query.title.$regex) {
        const regex = new RegExp(query.title.$regex, query.title.$options || '');
        if (!regex.test(tasks[id].title)) match = false;
      }
      if (match) results.push(tasks[id]);
    }
    // Return a chainable object that acts like a Promise
    const sortedResults = {
      sort: function(sortObj) {
        if (sortObj.createdAt === -1) {
          results.sort((a, b) => b.createdAt - a.createdAt);
        }
        return results;
      }
    };
    // Make it thenable (works as a Promise)
    return Promise.resolve(results);
  }
  
  static async findOne(query) {
    for (let id in tasks) {
      let match = true;
      if (query._id && id !== query._id) match = false;
      if (query.user && String(tasks[id].user) !== String(query.user)) match = false;
      if (match) return tasks[id];
    }
    return null;
  }
  
  static async findOneAndDelete(query) {
    for (let id in tasks) {
      let match = true;
      if (query._id && id !== query._id) match = false;
      if (query.user && String(tasks[id].user) !== String(query.user)) match = false;
      if (match) {
        const task = tasks[id];
        delete tasks[id];
        return task;
      }
    }
    return null;
  }
}

module.exports = { MockUser, MockTask, resetMocks: () => { Object.keys(users).forEach(k => delete users[k]); Object.keys(tasks).forEach(k => delete tasks[k]); } };
