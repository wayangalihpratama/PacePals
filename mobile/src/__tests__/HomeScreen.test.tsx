import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import HomeScreen from '../screens/HomeScreen';

// Mock react-native-maps
jest.mock('react-native-maps', () => {
  const React = require('react');
  const { View } = require('react-native');
  class MockMapView extends React.Component {
    render() {
      return <View>{this.props.children}</View>;
    }
  }
  class MockPolyline extends React.Component {
    render() {
      return <View />;
    }
  }
  return {
    __esModule: true,
    default: MockMapView,
    Polyline: MockPolyline,
  };
});

describe('HomeScreen Component', () => {
  const mockProps = {
    isTracking: false,
    activityType: 'RUN' as const,
    setActivityType: jest.fn(),
    distance: 0,
    duration: 0,
    routePoints: [],
    onStartStop: jest.fn(),
  };

  it('renders correctly in ready status', () => {
    const { getByText } = render(<HomeScreen {...mockProps} />);
    expect(getByText('Run')).toBeTruthy();
    expect(getByText('Cycling')).toBeTruthy();
    expect(getByText('START')).toBeTruthy();
  });

  it('toggles activity type when ready', () => {
    const { getByText } = render(<HomeScreen {...mockProps} />);
    const cyclingBtn = getByText('Cycling');
    fireEvent.press(cyclingBtn);
    expect(mockProps.setActivityType).toHaveBeenCalledWith('CYCLING');
  });

  it('triggers start/stop handler on button click', () => {
    const { getByText } = render(<HomeScreen {...mockProps} />);
    const actionBtn = getByText('START');
    fireEvent.press(actionBtn);
    expect(mockProps.onStartStop).toHaveBeenCalled();
  });

  it('displays tracking indicators when isTracking is true', () => {
    const { getByText } = render(
      <HomeScreen {...mockProps} isTracking={true} distance={1500} duration={360} />
    );
    expect(getByText('STOP WORKOUT')).toBeTruthy();
    expect(getByText(/1\.50/)).toBeTruthy(); // 1500 meters is 1.50 km
  });
});
