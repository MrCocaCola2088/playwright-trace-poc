import { test, expect } from '@playwright/test';
import { TodoPage } from '../pages/todo.page';

/**
 * @site Navigation Context
 * -----------------------------------------------
 * Application: Playwright TodoMVC Demo (representative SaaS-style task list)
 * Entry:       /  (or /login in a real multi-tenant app → /dashboard → /tasks)
 * Happy path:  load app → add item → mark complete → filter → clear completed
 *
 * Key HTML elements & preferred selectors:
 *   - [data-testid="new-todo"] or .new-todo / input.placeholder="What needs to be done?"  New task input
 *   - [data-testid="todo-list"] or .todo-list                                           Task list container
 *   - [data-testid="todo-item"] or .todo-list li                                         Individual task
 *   - [data-testid="toggle"] or .toggle                                                  Complete checkbox
 *   - [data-testid="clear-completed"] or .clear-completed                                Clear completed button
 *   - .filters a[href*="active"]                                                         Filter: Active
 *   - .todo-count                                                                        Remaining count
 *
 * Known dynamic / flaky regions:
 *   - Item count text that updates on every change
 *   - Animations on add/remove
 *   - Local storage persistence (state survives reload)
 *
 * Agent / MCP notes:
 *   Prefer getByPlaceholder / getByRole / data-testid over brittle CSS.
 *   After actions that mutate the list, wait for the count or list length to stabilize.
 *   Trace artifacts are written to test-results/ and can be opened with `npx playwright show-trace`.
 * -----------------------------------------------
 */

test.describe('Trace Viewer capability – debugging happy path', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('add, complete, and filter a todo with full trace', async ({ page }) => {
    const todo = new TodoPage(page);

    await todo.addTodo('Ship HumanEvolution POC');
    await expect(todo.todoItems).toHaveCount(1);

    await todo.toggleTodo(0);
    await expect(todo.todoItems.nth(0)).toHaveClass(/completed/);

    await todo.filterBy('Active');
    await expect(todo.todoItems).toHaveCount(0);

    // Force a trace-worthy step that would be inspected on failure
    await page.screenshot({ path: 'test-results/manual-screenshot.png', fullPage: true });
  });

  test('trace captures network and console on mutation', async ({ page }) => {
    const todo = new TodoPage(page);
    await todo.addTodo('Inspect this in Trace Viewer');

    // Example of annotating a step for the trace
    await test.step('verify remaining count', async () => {
      await expect(page.locator('.todo-count')).toContainText('1 item left');
    });
  });
});
