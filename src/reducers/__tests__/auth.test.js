import authReducer from '../auth';
import {
  LOGIN,
  REGISTER,
  LOGIN_PAGE_UNLOADED,
  REGISTER_PAGE_UNLOADED,
  ASYNC_START,
  UPDATE_FIELD_AUTH
} from '../../constants/actionTypes';

describe('Auth Reducer', () => {
  it('should return the initial state', () => {
    const result = authReducer(undefined, { type: 'UNKNOWN' });
    expect(result).toEqual({});
  });

  describe('LOGIN', () => {
    it('should set user data and clear errors on successful login', () => {
      const action = {
        type: LOGIN,
        error: false,
        payload: {
          user: { username: 'testuser', email: 'test@example.com', token: 'abc123' }
        }
      };
      const result = authReducer({}, action);
      expect(result.inProgress).toBe(false);
      expect(result.errors).toBeNull();
    });

    it('should set errors on failed login', () => {
      const action = {
        type: LOGIN,
        error: true,
        payload: {
          errors: { 'email or password': ['is invalid'] }
        }
      };
      const result = authReducer({}, action);
      expect(result.inProgress).toBe(false);
      expect(result.errors).toEqual({ 'email or password': ['is invalid'] });
    });
  });

  describe('REGISTER', () => {
    it('should handle successful registration', () => {
      const action = {
        type: REGISTER,
        error: false,
        payload: {
          user: { username: 'newuser', email: 'new@example.com' }
        }
      };
      const result = authReducer({}, action);
      expect(result.inProgress).toBe(false);
      expect(result.errors).toBeNull();
    });

    it('should handle registration errors', () => {
      const action = {
        type: REGISTER,
        error: true,
        payload: {
          errors: { username: ['has already been taken'] }
        }
      };
      const result = authReducer({}, action);
      expect(result.errors).toEqual({ username: ['has already been taken'] });
    });
  });

  describe('LOGIN_PAGE_UNLOADED / REGISTER_PAGE_UNLOADED', () => {
    it('should reset state when leaving login page', () => {
      const state = { email: 'test@test.com', password: '123', errors: { email: ['invalid'] } };
      const result = authReducer(state, { type: LOGIN_PAGE_UNLOADED });
      expect(result).toEqual({});
    });

    it('should reset state when leaving register page', () => {
      const state = { username: 'test', email: 'test@test.com' };
      const result = authReducer(state, { type: REGISTER_PAGE_UNLOADED });
      expect(result).toEqual({});
    });
  });

  describe('ASYNC_START', () => {
    it('should set inProgress when login starts', () => {
      const action = { type: ASYNC_START, subtype: LOGIN };
      const result = authReducer({}, action);
      expect(result.inProgress).toBe(true);
    });

    it('should set inProgress when register starts', () => {
      const action = { type: ASYNC_START, subtype: REGISTER };
      const result = authReducer({}, action);
      expect(result.inProgress).toBe(true);
    });
  });

  describe('UPDATE_FIELD_AUTH', () => {
    it('should update email field', () => {
      const action = { type: UPDATE_FIELD_AUTH, key: 'email', value: 'new@email.com' };
      const result = authReducer({}, action);
      expect(result.email).toBe('new@email.com');
    });

    it('should update password field', () => {
      const action = { type: UPDATE_FIELD_AUTH, key: 'password', value: 'secret123' };
      const result = authReducer({}, action);
      expect(result.password).toBe('secret123');
    });
  });
});
