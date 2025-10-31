import React from 'react';
import '../../styles/scorecards.css';

interface ScorecardsGridProps {
  children: React.ReactNode;
}

const ScorecardsGrid: React.FC<ScorecardsGridProps> = ({ children }) => {
  return <div className="scorecards-grid">{children}</div>;
};

export default ScorecardsGrid;
