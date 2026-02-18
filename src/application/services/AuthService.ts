import bcrypt from 'bcryptjs';
import jwt, { SignOptions } from 'jsonwebtoken';
import config from '../../config';
import { AuthTokenPayload } from '../../types';

class AuthService {
  async hashPassword(password: string): Promise<string> {
    return bcrypt.hash(password, 12);
  }

  async comparePasswords(password: string, hash: string): Promise<boolean> {
    return bcrypt.compare(password, hash);
  }

  generateToken(payload: AuthTokenPayload): string {
    const options: SignOptions = { expiresIn: config.jwt.expiresIn as SignOptions['expiresIn'] };
    return jwt.sign(payload as object, config.jwt.secret, options);
  }

  verifyToken(token: string): AuthTokenPayload {
    return jwt.verify(token, config.jwt.secret) as AuthTokenPayload;
  }
}

export default AuthService;