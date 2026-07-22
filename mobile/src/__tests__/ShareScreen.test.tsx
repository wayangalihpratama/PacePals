import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ShareScreen from '../screens/ShareScreen';
import { Activity } from '../types';
import * as ImagePicker from 'expo-image-picker';

// Mock expo-image-picker
jest.mock('expo-image-picker', () => ({
  requestMediaLibraryPermissionsAsync: jest.fn().mockResolvedValue({ status: 'granted' }),
  launchImageLibraryAsync: jest.fn().mockResolvedValue({
    canceled: false,
    assets: [{ uri: 'mock-image-uri' }],
  }),
  MediaTypeOptions: {
    Images: 'Images',
  },
}));

// Mock react-native-view-shot
jest.mock('react-native-view-shot', () => {
  const React = require('react');
  const { View } = require('react-native');
  class ViewShot extends React.Component {
    render() {
      return <View {...this.props} />;
    }
  }
  return {
    __esModule: true,
    default: ViewShot,
    captureRef: jest.fn().mockResolvedValue('mock-captured-uri'),
  };
});

// Mock @shopify/react-native-skia
jest.mock('@shopify/react-native-skia', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    Canvas: ({ children }: any) => <View>{children}</View>,
    Path: () => <View />,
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

describe('ShareScreen Component', () => {
  const mockActivities: Activity[] = [
    {
      id: 'act-1',
      type: 'RUN',
      distance: 5000,
      duration: 1500,
      avgPace: 300,
      calories: 325,
      startedAt: '2026-07-10T10:00:00.000Z',
      route: [
        { latitude: -6.2088, longitude: 106.8456, timestamp: 1000 },
        { latitude: -6.2090, longitude: 106.8460, timestamp: 2000 },
      ],
      isSynced: false,
    },
  ];

  it('renders selector and default preview text when no photo picked', () => {
    const { getByText } = render(<ShareScreen activitiesList={mockActivities} />);
    expect(getByText('Select Activity to Overlay:')).toBeTruthy();
    expect(getByText('Tap Select Photo below to add a beautiful background image.')).toBeTruthy();
  });

  it('calls ImagePicker when clicking Select Photo', async () => {
    const { getByText } = render(<ShareScreen activitiesList={mockActivities} />);
    const selectBtn = getByText('Select Photo');

    fireEvent.press(selectBtn);

    await waitFor(() => {
      expect(ImagePicker.launchImageLibraryAsync).toHaveBeenCalled();
    });
  });
});
