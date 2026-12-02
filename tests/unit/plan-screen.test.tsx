import { render, screen } from '@testing-library/react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import PlanScreen from '../../app/(tabs)/plan';

const initialMetrics = {
  frame: { x: 0, y: 0, width: 390, height: 844 },
  insets: { top: 0, left: 0, right: 0, bottom: 0 },
};

describe('<PlanScreen />', () => {
  test('renders the Plan title', async () => {
    await render(
      <SafeAreaProvider initialMetrics={initialMetrics}>
        <PlanScreen />
      </SafeAreaProvider>,
    );

    expect(screen.getByText('Plan')).toBeTruthy();
    expect(
      screen.getByText(
        'Planning will ask how much, what is on hand, and which cuisine.',
      ),
    ).toBeTruthy();
  });
});
