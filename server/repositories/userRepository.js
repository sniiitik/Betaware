export class UserRepository {
  constructor(store) {
    this.store = store;
  }

  async findAll() {
    return this.store.read();
  }

  async findById(id) {
    const users = await this.findAll();
    return users.find((user) => user.id === id) || null;
  }

  async findByEmail(email) {
    const users = await this.findAll();
    return users.find((user) => user.email === email) || null;
  }

  async findByUsername(username) {
    const users = await this.findAll();
    return users.find((user) => user.username === username) || null;
  }

  async create(user) {
    const users = await this.findAll();
    const nextUsers = [user, ...users];
    await this.store.write(nextUsers);
    return user;
  }

  async update(updatedUser) {
    const users = await this.findAll();
    await this.store.write(
      users.map((user) => (user.id === updatedUser.id ? updatedUser : user)),
    );
    return updatedUser;
  }

  async delete(id) {
    const users = await this.findAll();
    await this.store.write(users.filter((user) => user.id !== id));
  }
}
