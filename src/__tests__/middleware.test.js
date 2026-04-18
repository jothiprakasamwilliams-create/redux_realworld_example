import { promiseMiddleware, localStorageMiddleware } from '../middleware';
import { ASYNC_START, ASYNC_END, LOGIN, REGISTER, LOGOUT } from '../constants/actionTypes';

describe('Promise Middleware', () => {
  let store;
  let next;

  beforeEach(() => {
    store = {
      dispatch: jest.fn(),
      getState: jest.fn().mockReturnValue({ viewChangeCounter: 0 })
    };
    next = jest.fn();
  });

  it('should pass non-promise actions to next middleware', () => {
    const action = { type: 'SOME_ACTION', payload: 'data' };
    promiseMiddleware(store)(next)(action);
    expect(next).toHaveBeenCalledWith(action);
    expect(store.dispatch).not.toHaveBeenCalled();
  });

  it('should dispatch ASYNC_START for promise actions', () => {
    const promise = new Promise(() => {});
    const action = { type: 'FETCH_DATA', payload: promise };
    promiseMiddleware(store)(next)(action);
    expect(store.dispatch).toHaveBeenCalledWith({
      type: ASYNC_START,
      subtype: 'FETCH_DATA'
    });
  });

  it('should handle resolved promises and dispatch result', async () => {
    const resolvedData = { articles: [], articlesCount: 0 };
    const promise = Promise.resolve(resolvedData);
    const action = { type: 'FETCH_ARTICLES', payload: promise };
    
    promiseMiddleware(store)(next)(action);
    
    await promise;
    await new Promise(resolve => setTimeout(resolve, 0));
    
    expect(store.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: ASYNC_END })
    );
  });

  it('should handle rejected promises with response body', async () => {
    const error = {
      response: {
        body: { errors: { email: ['is invalid'] } }
      }
    };
    const promise = Promise.reject(error);
    const action = { type: LOGIN, payload: promise };
    
    promiseMiddleware(store)(next)(action);
    
    try { await promise; } catch (e) {}
    await new Promise(resolve => setTimeout(resolve, 0));
    
    expect(store.dispatch).toHaveBeenCalledWith(
      expect.objectContaining({ type: ASYNC_END })
    );
  });

  it('should handle network errors when response is undefined', async () => {
    const error = new Error('Network Error');
    const promise = Promise.reject(error);
    const action = { type: LOGIN, payload: promise };
    
    promiseMiddleware(store)(next)(action);
    
    try { await promise; } catch (e) {}
    await new Promise(resolve => setTimeout(resolve, 0));
    
    expect(store.dispatch).toHaveBeenCalled();
  });
});

describe('LocalStorage Middleware', () => {
  let store;
  let next;
  let mockSetItem;

  beforeEach(() => {
    store = { dispatch: jest.fn(), getState: jest.fn() };
    next = jest.fn();
    mockSetItem = jest.fn();
    // Use defineProperty to mock localStorage in jsdom
    Object.defineProperty(window, 'localStorage', {
      value: {
        getItem: jest.fn(),
        setItem: mockSetItem,
        removeItem: jest.fn(),
        clear: jest.fn()
      },
      writable: true,
      configurable: true
    });
  });

  it('should store JWT token on successful login', () => {
    const action = {
      type: LOGIN,
      error: false,
      payload: { user: { token: 'jwt-token-123' } }
    };
    localStorageMiddleware(store)(next)(action);
    expect(mockSetItem).toHaveBeenCalledWith('jwt', 'jwt-token-123');
    expect(next).toHaveBeenCalledWith(action);
  });

  it('should store JWT token on successful registration', () => {
    const action = {
      type: REGISTER,
      error: false,
      payload: { user: { token: 'reg-token-456' } }
    };
    localStorageMiddleware(store)(next)(action);
    expect(mockSetItem).toHaveBeenCalledWith('jwt', 'reg-token-456');
  });

  it('should not store token on failed login', () => {
    const action = {
      type: LOGIN,
      error: true,
      payload: { errors: { email: ['is invalid'] } }
    };
    localStorageMiddleware(store)(next)(action);
    expect(mockSetItem).not.toHaveBeenCalled();
  });

  it('should clear token on logout', () => {
    const action = { type: LOGOUT };
    localStorageMiddleware(store)(next)(action);
    expect(mockSetItem).toHaveBeenCalledWith('jwt', '');
  });

  it('should pass through non-auth actions without modifying localStorage', () => {
    const action = { type: 'SOME_OTHER_ACTION' };
    localStorageMiddleware(store)(next)(action);
    expect(mockSetItem).not.toHaveBeenCalled();
    expect(next).toHaveBeenCalledWith(action);
  });
});
