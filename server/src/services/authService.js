const crypto = require('crypto');
const { verifyPassword } = require('./password');
const { AppError } = require('../errors');

class AuthService {
  constructor(userRepository) {
    this.users = userRepository;
    this.sessions = new Map();
  }
  login(username, password) {
    const user = typeof username === 'string' && this.users.findByUsername(username);
    if (!user || typeof password !== 'string' || !verifyPassword(password, user.password)) {
      throw new AppError('Invalid username or password', 401);
    }
    const token = crypto.randomBytes(24).toString('hex');
    this.sessions.set(token, { id: user.id, username: user.username, role: user.role });
    return { token, ...this.sessions.get(token) };
  }
  userFor(token) { return this.sessions.get(token) || null; }
  logout(token) { this.sessions.delete(token); }
}

module.exports = { AuthService };
