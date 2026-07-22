import React from 'react';
import { render } from '@testing-library/react-native';
import HistoryScreen from '../screens/HistoryScreen';
import { Activity } from '../types';

// Mock AnimatedTrace to prevent importing native Skia packages in this test suite
jest.mock('../components', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    AnimatedTrace: () => <View testID="mock-animated-trace" />,
  };
});

describe('HistoryScreen Component', () => {
  const mockActivities: Activity[] = [
    {
      id: 'act-1',
      type: 'RUN',
      distance: 5000, // 5 km
      duration: 1500, // 25 mins
      avgPace: 300,   // 5:00 /km
      calories: 325,
      startedAt: '2026-07-10T10:00:00.000Z',
      route: [],
      isSynced: false,
    },
  ];

  it('renders empty list correctly', () => {
    const { getByText } = render(<HistoryScreen activitiesList={[]} token={null} setToken={jest.fn()} />);
    expect(getByText('No workouts recorded yet.')).toBeTruthy();
  });

  it('renders list items correctly', () => {
    const { getByText } = render(
      <HistoryScreen activitiesList={mockActivities} token={null} setToken={jest.fn()} />
    );
    expect(getByText('RUN')).toBeTruthy();
    expect(getByText('5.00')).toBeTruthy();
    expect(getByText('25:00')).toBeTruthy();
    expect(getByText('5:00')).toBeTruthy();
  });
});
