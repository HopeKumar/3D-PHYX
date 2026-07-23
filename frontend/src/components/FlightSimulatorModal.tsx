import React from 'react';
import { Game } from './simulator/Game';

interface FlightSimulatorModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FlightSimulatorModal: React.FC<FlightSimulatorModalProps> = ({ isOpen, onClose }) => {
  return <Game isOpen={isOpen} onClose={onClose} />;
};

export default FlightSimulatorModal;
