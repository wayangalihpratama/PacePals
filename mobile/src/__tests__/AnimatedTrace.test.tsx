import React from 'react';
import { render } from '@testing-library/react-native';
import AnimatedTrace from '../components/AnimatedTrace';
import { GPSPoint } from '../types';

// Mock @shopify/react-native-skia
jest.mock('@shopify/react-native-skia', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Canvas: ({ children }: any) => <View testID="skia-canvas">{children}</View>,
    Path: () => <View testID="skia-path" />,
    Skia: {
      Path: {
        Make: () => ({
          moveTo: jest.fn(),
          lineTo: jest.fn(),
        }),
      },
    },
  };
});

describe('AnimatedTrace Skia Component', () => {
  const mockRoute: GPSPoint[] = [
    { latitude: -6.2088, longitude: 106.8456, timestamp: 1000 },
    { latitude: -6.2090, longitude: 106.8460, timestamp: 2000 },
  ];

  it('renders Skia Canvas and path overlay correctly when route exists', () => {
    const { getByTestId } = render(<AnimatedTrace route={mockRoute} isStatic={true} />);
    expect(getByTestId('skia-canvas')).toBeTruthy();
  });

  it('renders empty View placeholder when route is empty', () => {
    const { queryByTestId } = render(<AnimatedTrace route={[]} />);
    expect(queryByTestId('skia-canvas')).toBeNull();
  });
});
