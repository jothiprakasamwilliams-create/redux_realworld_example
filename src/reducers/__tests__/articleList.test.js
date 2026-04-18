import articleListReducer from '../articleList';
import {
  ARTICLE_FAVORITED,
  ARTICLE_UNFAVORITED,
  SET_PAGE,
  HOME_PAGE_LOADED,
  HOME_PAGE_UNLOADED,
  CHANGE_TAB,
  APPLY_TAG_FILTER
} from '../../constants/actionTypes';

describe('ArticleList Reducer', () => {
  const initialState = {};

  it('should return the initial state when no action is provided', () => {
    const result = articleListReducer(undefined, { type: 'UNKNOWN' });
    expect(result).toEqual({});
  });

  describe('HOME_PAGE_LOADED', () => {
    it('should populate articles and tags from API response', () => {
      const action = {
        type: HOME_PAGE_LOADED,
        tab: 'all',
        pager: jest.fn(),
        payload: [
          { tags: ['react', 'redux', 'testing'] },
          { articles: [{ slug: 'test-article', title: 'Test' }], articlesCount: 1 }
        ]
      };
      const result = articleListReducer(initialState, action);
      expect(result.tags).toEqual(['react', 'redux', 'testing']);
      expect(result.articles).toHaveLength(1);
      expect(result.articles[0].slug).toBe('test-article');
      expect(result.articlesCount).toBe(1);
      expect(result.currentPage).toBe(0);
      expect(result.tab).toBe('all');
    });

    it('should handle malformed payload gracefully with defensive checks', () => {
      const action = {
        type: HOME_PAGE_LOADED,
        tab: 'all',
        pager: jest.fn(),
        payload: { errors: { 'Network Error': ['Server unreachable'] } }
      };
      const result = articleListReducer(initialState, action);
      expect(result.tags).toEqual([]);
      expect(result.articles).toEqual([]);
      expect(result.articlesCount).toBe(0);
    });
  });

  describe('HOME_PAGE_UNLOADED', () => {
    it('should reset state to empty object', () => {
      const loadedState = {
        articles: [{ slug: 'test' }],
        tags: ['react'],
        currentPage: 2
      };
      const result = articleListReducer(loadedState, { type: HOME_PAGE_UNLOADED });
      expect(result).toEqual({});
    });
  });

  describe('SET_PAGE', () => {
    it('should update articles and current page', () => {
      const state = { articles: [], currentPage: 0 };
      const action = {
        type: SET_PAGE,
        page: 2,
        payload: {
          articles: [{ slug: 'page-2-article', title: 'Page 2' }],
          articlesCount: 20
        }
      };
      const result = articleListReducer(state, action);
      expect(result.currentPage).toBe(2);
      expect(result.articles[0].slug).toBe('page-2-article');
      expect(result.articlesCount).toBe(20);
    });
  });

  describe('ARTICLE_FAVORITED', () => {
    it('should update the favorited article in the list', () => {
      const state = {
        articles: [
          { slug: 'article-1', favorited: false, favoritesCount: 0 },
          { slug: 'article-2', favorited: false, favoritesCount: 5 }
        ]
      };
      const action = {
        type: ARTICLE_FAVORITED,
        payload: {
          article: { slug: 'article-1', favorited: true, favoritesCount: 1 }
        }
      };
      const result = articleListReducer(state, action);
      expect(result.articles[0].favorited).toBe(true);
      expect(result.articles[0].favoritesCount).toBe(1);
      expect(result.articles[1].favorited).toBe(false);
    });
  });

  describe('ARTICLE_UNFAVORITED', () => {
    it('should update the unfavorited article in the list', () => {
      const state = {
        articles: [
          { slug: 'article-1', favorited: true, favoritesCount: 3 }
        ]
      };
      const action = {
        type: ARTICLE_UNFAVORITED,
        payload: {
          article: { slug: 'article-1', favorited: false, favoritesCount: 2 }
        }
      };
      const result = articleListReducer(state, action);
      expect(result.articles[0].favorited).toBe(false);
      expect(result.articles[0].favoritesCount).toBe(2);
    });
  });

  describe('CHANGE_TAB', () => {
    it('should update tab and reset articles', () => {
      const state = { tab: 'all', articles: [], tag: 'react' };
      const action = {
        type: CHANGE_TAB,
        tab: 'feed',
        pager: jest.fn(),
        payload: {
          articles: [{ slug: 'feed-article' }],
          articlesCount: 1
        }
      };
      const result = articleListReducer(state, action);
      expect(result.tab).toBe('feed');
      expect(result.tag).toBeNull();
      expect(result.currentPage).toBe(0);
    });
  });

  describe('APPLY_TAG_FILTER', () => {
    it('should filter articles by tag and reset tab', () => {
      const state = { tab: 'all', articles: [] };
      const action = {
        type: APPLY_TAG_FILTER,
        tag: 'javascript',
        pager: jest.fn(),
        payload: {
          articles: [{ slug: 'js-article' }],
          articlesCount: 1
        }
      };
      const result = articleListReducer(state, action);
      expect(result.tag).toBe('javascript');
      expect(result.tab).toBeNull();
      expect(result.articles[0].slug).toBe('js-article');
    });
  });
});
