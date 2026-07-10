import React from 'react';
import { render, fireEvent } from '@testing-library/react-native';
import BottomTabBar from '../components/BottomTabBar';

describe('BottomTabBar Component', () => {
  it('renders all tab buttons correctly', () => {
    const mockSetActiveTab = jest.fn();
    const { getByText } = render(
      <BottomTabBar activeTab="HOME" setActiveTab={mockSetActiveTab} />
    );

    expect(getByText('Tracker')).toBeTruthy();
    expect(getByText('History')).toBeTruthy();
    expect(getByText('Canvas')).toBeTruthy();
  });

  it('triggers setActiveTab callback on press', () => {
    const mockSetActiveTab = jest.fn();
    const { getByText } = render(
      <BottomTabBar activeTab="HOME" setActiveTab={mockSetActiveTab} />
    );

    fireEvent.press(getByText('History'));
    expect(mockSetActiveTab).toHaveBeenCalledWith('HISTORY');
  });
});
