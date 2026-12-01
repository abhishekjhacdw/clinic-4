import { expect, test } from '@jest/globals';
import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router';
import App from './App.jsx';

function renderAt(path) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  );
}

/** Run 3ad043fc48df4822b1b2330a8c7d0dd8, TASK-002, AC-002: each path marks its current link. */
test.each([
  ['/', 'Book a visit', 'Book a visit'],
  ['/reschedule', 'Reschedule a visit', 'Reschedule'],
])('shows the matching heading and current navigation at %s', (path, heading, link) => {
  renderAt(path);

  expect(screen.getByRole('heading', { level: 1 }).textContent).toBe(heading);
  expect(screen.getByRole('link', { name: link, current: 'page' })).toBeTruthy();
});

/** Run 3ad043fc48df4822b1b2330a8c7d0dd8, TASK-002, AC-002: Enter skips the header to main. */
test('moves focus to main when the first tab stop is activated', async () => {
  const user = userEvent.setup();
  renderAt('/');

  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Skip to main content' }));
  await user.keyboard('{Enter}');
  expect(document.activeElement).toBe(screen.getByRole('main'));
});

/** Run 3ad043fc48df4822b1b2330a8c7d0dd8, TASK-002, AC-002: keyboard routing focuses the new h1. */
test('focuses the reschedule heading after keyboard navigation', async () => {
  const user = userEvent.setup();
  renderAt('/');

  await user.tab();
  await user.tab();
  await user.tab();
  await user.tab();
  expect(document.activeElement).toBe(screen.getByRole('link', { name: 'Reschedule' }));
  await user.keyboard('{Enter}');
  const heading = await screen.findByRole('heading', { name: 'Reschedule a visit', level: 1 });
  await waitFor(() => expect(document.activeElement).toBe(heading));
});

/** Run 3ad043fc48df4822b1b2330a8c7d0dd8, TASK-002, AC-002: keyboard toggles theme and state. */
test('toggles dark mode with Space and Enter', async () => {
  const user = userEvent.setup();
  const { container } = renderAt('/');
  const button = screen.getByRole('button', { name: 'Dark mode', pressed: false });

  await user.tab({ shift: true });
  expect(document.activeElement).toBe(button);
  await user.keyboard(' ');
  expect(button.getAttribute('aria-pressed')).toBe('true');
  expect(container.firstElementChild.dataset.theme).toBe('dark');
  await user.keyboard('{Enter}');
  expect(button.getAttribute('aria-pressed')).toBe('false');
  expect(container.firstElementChild.dataset.theme).toBe('light');
});
