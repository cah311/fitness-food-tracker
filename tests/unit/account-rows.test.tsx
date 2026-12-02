import { fireEvent, render, screen } from '@testing-library/react-native';

import { AccountRows } from '@/features/settings/AccountRows';

const handlers = {
  onSignIn: jest.fn(),
  onSignOut: jest.fn(),
  onRetryProfile: jest.fn(),
};

describe('account rows', () => {
  beforeEach(() => {
    handlers.onSignIn.mockClear();
    handlers.onSignOut.mockClear();
    handlers.onRetryProfile.mockClear();
  });

  test('a signed-out person can open sign in, and delete stays closed', async () => {
    await render(
      <AccountRows
        email={null}
        roleLabel={null}
        profileError={null}
        signingOut={false}
        {...handlers}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Sign in' }));
    expect(handlers.onSignIn).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole('button', { name: 'Sign out' })).toBeNull();

    fireEvent.press(
      screen.getByRole('button', {
        name: 'Delete account. Arrives in Phase 6',
      }),
    );
    expect(handlers.onSignOut).not.toHaveBeenCalled();
  });

  test('a signed-in person sees the same email and can sign out', async () => {
    await render(
      <AccountRows
        email="a@example.com"
        roleLabel="Member"
        profileError={null}
        signingOut={false}
        {...handlers}
      />,
    );

    expect(screen.getByText('a@example.com')).toBeTruthy();
    expect(screen.getByText('Member')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Sign out' }));
    expect(handlers.onSignOut).toHaveBeenCalledTimes(1);
  });
});
