export class UserService {
  constructor(userRepository) {
    this.userRepository = userRepository;
  }

  async getUsers() {
    const users = await this.userRepository.findAll();
    return users.map((user) => ({
      id: user.id,
      email: user.email,
      name: user.name,
      username: user.username,
      role: user.role,
      createdAt: user.createdAt,
    }));
  }

  async updateRole(id, role, actor) {
    const roles = ['member', 'reviewer', 'admin', 'owner'];
    if (!roles.includes(role)) {
      throw new Error('Invalid role');
    }

    if (!actor || !['admin', 'owner'].includes(actor.role)) {
      throw new Error('Admin access required');
    }

    const user = await this.userRepository.findById(id);
    if (!user) {
      throw new Error('User not found');
    }

    if (actor.id === user.id && actor.role !== role) {
      throw new Error('You cannot change your own role');
    }

    const changesPrivilegedRole =
      ['admin', 'owner'].includes(user.role) || ['admin', 'owner'].includes(role);
    if (changesPrivilegedRole && actor.role !== 'owner') {
      throw new Error('Only the owner can manage admins and owners');
    }

    const updated = await this.userRepository.update({
      ...user,
      role,
      updatedAt: new Date().toISOString(),
    });

    return {
      id: updated.id,
      email: updated.email,
      name: updated.name,
      username: updated.username,
      role: updated.role,
      createdAt: updated.createdAt,
    };
  }
}
