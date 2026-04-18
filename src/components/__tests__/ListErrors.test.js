import React from 'react';
import { render } from '@testing-library/react';
import ListErrors from '../../components/ListErrors';

describe('ListErrors Component', () => {
  it('should render nothing when no errors are provided', () => {
    const { container } = render(<ListErrors errors={null} />);
    expect(container.firstChild).toBeNull();
  });

  it('should render error messages when errors object is provided', () => {
    const errors = {
      email: ['is invalid'],
      password: ['is too short']
    };
    const { container } = render(<ListErrors errors={errors} />);
    const listItems = container.querySelectorAll('li');
    expect(listItems).toHaveLength(2);
    expect(listItems[0].textContent).toContain('email');
    expect(listItems[0].textContent).toContain('is invalid');
    expect(listItems[1].textContent).toContain('password');
    expect(listItems[1].textContent).toContain('is too short');
  });

  it('should render errors in an unordered list', () => {
    const errors = { username: ['has already been taken'] };
    const { container } = render(<ListErrors errors={errors} />);
    const list = container.querySelector('ul.error-messages');
    expect(list).toBeInTheDocument();
    expect(list.children).toHaveLength(1);
  });

  it('should render nothing when errors is undefined', () => {
    const { container } = render(<ListErrors />);
    expect(container.firstChild).toBeNull();
  });
});
