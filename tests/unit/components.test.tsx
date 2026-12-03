import {
  fireEvent,
  render,
  screen,
  userEvent,
} from '@testing-library/react-native';
import type { ReactElement } from 'react';
import { Text } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { Button } from '@/components/Button';
import { Card } from '@/components/Card';
import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { Input } from '@/components/Input';
import { LoadingState } from '@/components/LoadingState';
import { Screen } from '@/components/Screen';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

function renderWithSafeArea(ui: ReactElement) {
  return render(
    <SafeAreaProvider initialMetrics={initialMetrics}>{ui}</SafeAreaProvider>,
  );
}

describe('design system', () => {
  test('Screen renders its children', async () => {
    await renderWithSafeArea(
      <Screen>
        <Card title="Tonight">
          <Text>Chicken</Text>
        </Card>
      </Screen>,
    );

    expect(screen.getByText('Chicken')).toBeTruthy();
  });

  test('Button renders its label and a disabled button does not fire', async () => {
    const onPress = jest.fn();

    await render(
      <Button
        label="Save"
        accessibilityLabel="Save the plan"
        onPress={onPress}
        disabled
      />,
    );

    expect(screen.getByText('Save')).toBeTruthy();
    fireEvent.press(screen.getByRole('button', { name: 'Save the plan' }));
    expect(onPress).not.toHaveBeenCalled();
  });

  test('a password field can be revealed', async () => {
    await render(
      <Input
        label="Password"
        value="secret1"
        onChangeText={() => undefined}
        secureTextEntry
      />,
    );

    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(true);
    const user = userEvent.setup();
    await user.press(screen.getByRole('button', { name: 'Show password' }));
    expect(screen.getByLabelText('Password').props.secureTextEntry).toBe(false);
  });

  test('Input shows its error', async () => {
    await render(
      <Input
        label="Email"
        value=""
        onChangeText={() => undefined}
        error="Enter an email"
      />,
    );

    expect(screen.getByText('Enter an email')).toBeTruthy();
  });

  test('Card renders its children', async () => {
    await render(
      <Card title="Dinner">
        <Text>Biryani</Text>
      </Card>,
    );

    expect(screen.getByText('Biryani')).toBeTruthy();
  });

  test('EmptyState renders its title', async () => {
    await render(<EmptyState title="Plan" sentence="Nothing here yet." />);

    expect(screen.getByText('Plan')).toBeTruthy();
  });

  test('LoadingState renders', async () => {
    await render(<LoadingState />);

    expect(screen.getByLabelText('Loading')).toBeTruthy();
  });

  test('ErrorState retry fires', async () => {
    const onRetry = jest.fn();

    await render(
      <ErrorState
        message="The catalog could not be loaded."
        onRetry={onRetry}
      />,
    );

    fireEvent.press(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });
});
