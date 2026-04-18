import commonReducer from '../common';
import {
  APP_LOAD,
  REDIRECT,
  LOGOUT,
  LOGIN,
  REGISTER,
  ARTICLE_SUBMITTED,
  DELETE_ARTICLE,
  SETTINGS_SAVED
} from '../../constants/actionTypes';

describe('Common Reducer', () => {
  it('should return the initial state', () => {
    const result = commonReducer(undefined, { type: 'UNKNOWN' });
    expect(result).toEqual({ appName: 'Conduit', token: null, viewChangeCounter: 0 });
  });

  describe('APP_LOAD', () => {
    it('should set current user and token on app load', () => {
      const action = {
        type: APP_LOAD,
        token: 'test-jwt-token',
        payload: { user: { username: 'testuser', email: 'test@example.com' } },
        skipTracking: true
      };
      const result = commonReducer(undefined, action);
      expect(result.token).toBe('test-jwt-token');
      expect(result.currentUser).toEqual({ username: 'testuser', email: 'test@example.com' });
      expect(result.appLoaded).toBe(true);
    });

    it('should handle app load without a logged-in user', () => {
      const action = {
        type: APP_LOAD,
        token: null,
        payload: null,
        skipTracking: true
      };
      const result = commonReducer(undefined, action);
      expect(result.token).toBeNull();
      expect(result.currentUser).toBeNull();
      expect(result.appLoaded).toBe(true);
    });
  });

  describe('REDIRECT', () => {
    it('should clear redirectTo after redirect', () => {
      const state = { appName: 'Conduit', redirectTo: '/login', viewChangeCounter: 0 };
      const result = commonReducer(state, { type: REDIRECT });
      expect(result.redirectTo).toBeNull();
    });
  });

  describe('LOGOUT', () => {
    it('should clear user data and token on logout', () => {
      const state = {
        appName: 'Conduit',
        token: 'abc',
        currentUser: { username: 'test' },
        viewChangeCounter: 0
      };
      const result = commonReducer(state, { type: LOGOUT });
      expect(result.token).toBeNull();
      expect(result.currentUser).toBeNull();
      expect(result.redirectTo).toBe('/');
    });
  });

  describe('LOGIN', () => {
    it('should set user and redirect on successful login', () => {
      const action = {
        type: LOGIN,
        error: false,
        payload: { user: { username: 'testuser', token: 'new-token' } }
      };
      const result = commonReducer(undefined, action);
      expect(result.token).toBe('new-token');
      expect(result.currentUser).toEqual({ username: 'testuser', token: 'new-token' });
      expect(result.redirectTo).toBe('/');
    });

    it('should not set user data on failed login', () => {
      const action = {
        type: LOGIN,
        error: true,
        payload: { errors: { email: ['is invalid'] } }
      };
      const result = commonReducer(undefined, action);
      expect(result.token).toBeNull();
      expect(result.currentUser).toBeNull();
    });
  });

  describe('REGISTER', () => {
    it('should set user and redirect on successful registration', () => {
      const action = {
        type: REGISTER,
        error: false,
        payload: { user: { username: 'newuser', token: 'reg-token' } }
      };
      const result = commonReducer(undefined, action);
      expect(result.token).toBe('reg-token');
      expect(result.currentUser).toEqual({ username: 'newuser', token: 'reg-token' });
      expect(result.redirectTo).toBe('/');
    });
  });

  describe('ARTICLE_SUBMITTED', () => {
    it('should redirect to article page on successful submission', () => {
      const action = {
        type: ARTICLE_SUBMITTED,
        payload: { article: { slug: 'my-new-article' } }
      };
      const result = commonReducer(undefined, action);
      expect(result.redirectTo).toBe('/article/my-new-article');
    });
  });

  describe('DELETE_ARTICLE', () => {
    it('should redirect to home page after article deletion', () => {
      const result = commonReducer(undefined, { type: DELETE_ARTICLE });
      expect(result.redirectTo).toBe('/');
    });
  });
});
