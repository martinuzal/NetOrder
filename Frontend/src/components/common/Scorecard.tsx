import React from 'react';
import Tooltip from './Tooltip';
import '../../styles/scorecards.css';

export interface ScorecardProps {
  label: string;
  value: number | string;
  icon: string;
  color?: 'blue' | 'purple' | 'green' | 'orange' | 'red' | 'yellow' | 'indigo' | 'pink';
  formatValue?: (value: number | string) => string;
  subtitle?: string;
  tooltip?: string | React.ReactNode;
}

const Scorecard: React.FC<ScorecardProps> = ({
  label,
  value,
  icon,
  color = 'blue',
  formatValue,
  subtitle,
  tooltip
}) => {
  const displayValue = formatValue ? formatValue(value) : value;

  const scorecardContent = (
    <div className={`scorecard scorecard-${color}`}>
      <div className="scorecard-icon">
        <span className="material-icons-outlined">{icon}</span>
      </div>
      <div className="scorecard-content">
        <div className="scorecard-label">{label}</div>
        <div className="scorecard-value">{displayValue}</div>
        {subtitle && <div className="scorecard-subtitle">{subtitle}</div>}
      </div>
    </div>
  );

  if (tooltip) {
    return (
      <Tooltip content={tooltip} position="top">
        {scorecardContent}
      </Tooltip>
    );
  }

  return scorecardContent;
};

export default Scorecard;
